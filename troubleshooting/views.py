import numpy as np
from django.views.decorators.csrf import csrf_protect
import json
import pandas as pd
from xgboost import XGBClassifier
import pickle
from django.views.decorators.csrf import csrf_exempt
from .models import ModelManagement
from django.core.files import File
import os
from django.conf import settings
from django.core.files.base import ContentFile
from collections import Counter
from management.models import AccountManagement
from django.shortcuts import render, redirect
from django.contrib import messages
from .models import DiagnosisResult
from django.http import JsonResponse


@csrf_protect
def fault_visualization(request):
    email = request.session.get('email')
    account_information = AccountManagement.objects.filter(account=email).first()
    try:
        account = AccountManagement.objects.get(account=email)
    except AccountManagement.DoesNotExist:
        # 错误处理，例如显示错误消息或者重定向到其他页面
        return redirect('sign_in')  # 如果没有找到用户，可以重定向他们到登陆页面

    # 获取当前登录用户的最新诊断结果
    try:
        latest_result = DiagnosisResult.objects.filter(account=account).latest('diagnosis_time')
    except DiagnosisResult.DoesNotExist:
        request.session['error_message'] = "您还没有进行过诊断，请诊断后查看结果"
        error_message = request.session.pop('error_message', None)
        return render(request, 'FaultDetection.html', {'account_information': account_information,'error_message': error_message})

    # 读取CSV文件
    df = pd.read_csv(latest_result.file_path.path)

    # 创建一个默认的计数字典，所有类别的计数默认为0
    default_counts = {i: 0 for i in range(6)}
    # 计算统计结果
    labels = df['label'].values
    actual_counts = Counter(labels)
    counts = {**default_counts, **actual_counts}
    total_count = len(labels)
    fault_count = sum(v for k, v in counts.items() if k != 0)

    # 特征重要性的图
    feature_importance = latest_result.feature_importance.items()
    # 最重要特征的箱线图数据

    feature_importance_box_chart = sorted(latest_result.feature_importance.items(), key=lambda x: x[1], reverse=True)

    top_five_important_features = [item[0] for item in feature_importance_box_chart[:5]]

    unique_predictions = np.unique(labels)
    # 为最重要的前五个特征生成箱线图数据
    boxplot_data = []
    for feature in top_five_important_features:
        feature_boxplot_data = []
        for prediction in unique_predictions:
            feature_values = df[df['label'] == prediction][feature].values
            # Handle NaN values
            feature_values = feature_values[~np.isnan(feature_values)]

            if feature_values.size != 0:
                feature_boxplot_data.append({
                    'label': str(prediction),
                    'data': [
                        np.nanmin(feature_values),  # min
                        np.nanpercentile(feature_values, 25),  # Q1
                        np.nanmedian(feature_values),  # median (Q2)
                        np.nanpercentile(feature_values, 75),  # Q3
                        np.nanmax(feature_values),  # max
                    ]
                })
            else:
                # 如果没有特征值，可以将每个属性设为NaN或其它特定值
                feature_boxplot_data.append({
                    'label': str(prediction),
                    'data': [
                        0,  # min
                        0,  # Q1
                        0,  # median (Q2)
                        0,  # Q3
                        0,  # max
                    ]
                })
        # 根据标签排序
        feature_boxplot_data = sorted(feature_boxplot_data, key=lambda x: x['label'])

        boxplot_data.append({
            'feature': feature,
            'boxplot_data': feature_boxplot_data
        })

    class_counts_chart = sorted([{'name': f'{k}', 'value': v} for k, v in counts.items()], key=lambda x: x['name'])

    # Get history data
    history_data = DiagnosisResult.objects.filter(account=account)\
        .values("result_label", "diagnosis_time", "class_result_counts").order_by('diagnosis_time')

    history_counts = []
    for result in history_data:
        class_counts = {str(i): 0 for i in range(6)}
        for class_label, count in result["class_result_counts"].items():
            class_counts[class_label] += count
        history_counts.append(class_counts)

    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':  # 如果请求期望返回的是 JSON，那就返回JSONResponse
        return JsonResponse({
            'total': total_count,
            'total_faults': fault_count,
            'class_counts_chart': class_counts_chart,
            'feature_importance': list(feature_importance),  # 新增的部分
            'boxplot_data': boxplot_data,  # 新增的部分
            'history_counts': history_counts,
        })

    class_counts = dict(sorted(
        {f'Class_{k}': {'class': f'Class {k}', 'count': v if v is not None else 0} for k, v in counts.items()}.items(),
        key=lambda item: item[0]))
    # 如果请求期望返回的是 HTML，那就返回render的结果
    return render(request, 'FaultVisualization.html', {
        'total': total_count,
        'total_faults': fault_count,
        'class_counts': class_counts,
        'account_information': account_information,
    })


@csrf_exempt
def model_train(request):
    email = request.session.get('email')
    account_information = AccountManagement.objects.filter(account=email).first()
    return render(request, 'ModelTrain.html', {'account_information': account_information})


@csrf_exempt
def fault_detection(request):
    email = request.session.get('email')
    account_information = AccountManagement.objects.filter(account=email).first()
    return render(request, 'FaultDetection.html', {'account_information': account_information})


def convert_non_nan(val):
    if pd.isna(val):
        return val
    else:
        return pd.to_numeric(val, errors='coerce')


@csrf_exempt
def train_model(request):
    if request.method == 'POST':
        email = request.session.get('email')
        # 根据email查询对应的用户
        try:
            account = AccountManagement.objects.get(account=email)
        except AccountManagement.DoesNotExist:
            # 错误处理，例如显示错误消息或者重定向到其他页面
            return redirect('sign_in')  # 如果没有找到用户，可以重定向他们到登陆页面
        try:
            data = json.loads(request.body.decode('utf-8'))
            model_name = data['modelName']
            data = data['data']

            df = pd.DataFrame(data)
            df.set_index('sample_id', inplace=True)
            df.replace('', np.nan, inplace=True)
            if df.iloc[0].isna().all():
                df = df.iloc[1:]
            df.dropna(subset=['label'], inplace=True)
            x_train = df.drop(columns=['label'])
            # 将所有的列转换为数字类型
            x_train = x_train.applymap(convert_non_nan)

            y_train = df['label']
            # 将标签转换为整数
            y_train = y_train.astype(int)
            model = XGBClassifier(
                learning_rate=0.15,
                max_depth=3,
                n_estimators=84,
                tree_method='hist',
                gpu_id=0,
                eval_metric='mlogloss'
            )
            # 检查目录是否存在
            model_dir = os.path.join(settings.MEDIA_ROOT, 'models')
            if not os.path.exists(model_dir):
                os.makedirs(model_dir)
            model_dir = os.path.join(settings.MEDIA_ROOT, 'tmp')
            if not os.path.exists(model_dir):
                os.makedirs(model_dir)
            model_file_path1 = os.path.join(settings.MEDIA_ROOT, 'tmp', f"{model_name}.pkl")
            model.fit(x_train, y_train)

            pickle.dump(model, open(model_file_path1, "wb"))

            model_info = ModelManagement(
                account=account,
                model_name=model_name,
                model_size=os.path.getsize(model_file_path1),  # 获取模型文件的大小
                model_file=File(open(model_file_path1, "rb"), name=f"{model_name}.pkl")
            )
            model_info.save()  # Save the model first time

            os.remove(model_file_path1)  # Delete the file from file system

            model_file_url = model_info.model_file.url  # 获取新保存的模型文件的 URL
            return JsonResponse({'status': 'success', 'model_file_url': model_file_url})
        except Exception as e:
            # 发送错误信息到客户端
            return JsonResponse({'status': 'error', 'message': str(e)})
    else:
        return JsonResponse({'status': 'error', 'message': 'Only POST requests are allowed.'})


@csrf_exempt
def check_model_training(request):
    if request.method == 'GET':
        model_name = request.GET.get('model_name', None)

        if model_name is None:
            return JsonResponse({'status': 'error', 'message': 'Model name is required.'})

        model_info_list = ModelManagement.objects.filter(model_name=model_name).order_by('-model_upload_time')
        if model_info_list.exists():
            model_info = model_info_list.first()
            return JsonResponse({'status': 'success', 'model_file_url': model_info.model_file.url})
        else:
            return JsonResponse({'status': 'pending'})
    else:
        return JsonResponse({'status': 'error', 'message': 'Only GET requests are allowed.'})


@csrf_exempt
def diagnose(request):
    if request.method == 'POST':
        email = request.session.get('email')
        # 根据email查询对应的用户
        try:
            account = AccountManagement.objects.get(account=email)
        except AccountManagement.DoesNotExist:
            # 错误处理，例如显示错误消息或者重定向到其他页面
            return redirect('sign_in')  # 如果没有找到用户，可以重定向他们到登陆页面

        data = json.loads(request.body)  # 获取前端发送过来的数据
        result_name = data['resultName']
        data = data['data']
        # 从数据中解析出特征和目标变量
        x_test = pd.DataFrame(data)
        x_test.set_index('sample_id', inplace=True)
        # x_test = x_test.drop(columns=x_test.columns[-1])
        x_test = x_test.applymap(convert_non_nan)
        if x_test.iloc[0].isna().all():
            x_test = x_test.iloc[1:]
        # 创建并训练XGBoost分类器
        model = XGBClassifier(tree_method='hist', gpu_id=0, eval_metric='mlogloss',
                              learning_rate=0.15, n_estimators=84, max_depth=3)

        # 加载训练好的模型
        model_file_path = os.path.join(settings.MEDIA_ROOT, 'myData/train.csv')
        train_data = pd.read_csv(model_file_path)
        x_train = train_data.drop(columns=['label'])
        x_train.set_index('sample_id', inplace=True)
        x_train = x_train.applymap(convert_non_nan)

        y_train = train_data['label']
        y_train = y_train.astype(int)

        model.fit(x_train, y_train)
        # 使用模型做出预测
        y_pred = model.predict(x_test)
        x_test['label'] = y_pred

        # 计算每个类别的数量
        # 计算每个类别的数量
        class_result_counts = pd.Series(y_pred).value_counts()
        class_result_counts = class_result_counts.to_dict()  # convert to dict
        # change int64 to int
        class_result_counts = {k: int(v) for k, v in class_result_counts.items()}

        # 获取特征重要性并转换成字典
        feature_importance = model.feature_importances_
        feature_importance_dict = {feature: float(importance) for feature, importance in zip(x_test.columns,
                                                                                             feature_importance)}

        # 将预测结果保存到CSV文件
        model_dir = os.path.join(settings.MEDIA_ROOT, 'diagnosis_results')
        if not os.path.exists(model_dir):
            os.makedirs(model_dir)

        # 将预测结果转换为CSV格式的字符串
        csv_data = x_test.to_csv(index=True, lineterminator='\n')

        # 创建一个新的文件
        csv_file = ContentFile(csv_data)

        # 将诊断结果保存到数据库
        diagnosis_result = DiagnosisResult(
            account=account,
            result_name=result_name,
            file_size=csv_file.size,
            feature_importance=feature_importance_dict,
            class_result_counts=class_result_counts,  # 新增的部分
        )
        diagnosis_result.file_path.save(f"{result_name}.csv", csv_file)
        diagnosis_result.save()
        result_file_url = diagnosis_result.file_path.url  # 获取新保存的模型文件的 URL

        return JsonResponse({"status": "success", 'result_file_url': result_file_url})

    return JsonResponse({"status": "error", "message": "Invalid request method."})


@csrf_exempt
def check_diagnose_result(request):
    if request.method == 'GET':
        result_name = request.GET.get('result_name', None)

        if result_name is None:
            return JsonResponse({'status': 'error', 'message': 'Model name is required.'})

        result_info_list = DiagnosisResult.objects.filter(result_name=result_name).order_by('-diagnosis_time')
        if result_info_list.exists():
            result_info = result_info_list.first()
            return JsonResponse({'status': 'success', 'result_file_url': result_info.file_path.url})
        else:
            return JsonResponse({'status': 'pending'})
    else:
        return JsonResponse({'status': 'error', 'message': 'Only GET requests are allowed.'})
