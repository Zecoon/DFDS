import json
from .models import FaultManagement
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
from django.utils import timezone
from django.core.validators import validate_email, ValidationError
import re
from django.core.mail import send_mail
from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth.hashers import make_password
from .models import AccountManagement
import random
from .models import LogEntry
from django.core.exceptions import ObjectDoesNotExist
from troubleshooting.models import ModelManagement


@csrf_exempt
def sign_up(request):
    if request.method == 'POST':
        email = request.POST.get('email')
        password1 = request.POST.get('password1')
        password2 = request.POST.get('password2')
        agreement = request.POST.get('agreement') == 'true'
        # Validate email format
        try:
            validate_email(email)
        except ValidationError:
            messages.error(request, '邮箱格式不正确')
            return render(request, 'SignUp.html', {'email': email})

        # Check if email is already registered
        if AccountManagement.objects.filter(account=email).exists():
            messages.error(request, '该邮箱已被注册')
            return render(request, 'SignUp.html', {'email': email})

        # Check if passwords match
        if password1 != password2:
            messages.error(request, '两次输入的密码不一致')
            return render(request, 'SignUp.html', {'email': email, 'password1': password1, 'password2': password2})

        # Validate password format
        if len(password1) < 8 or not re.match(r'^[a-zA-Z0-9_!@#$%^&*()+=-{}[\]:;<>?,.]*$', password1):
            messages.error(request, '密码格式不正确，请输入8位及以上的数字、字母或字符')
            return render(request, 'SignUp.html', {'email': email, 'password1': password1, 'password2': password2})

        if not agreement:
            messages.error(request, '请勾选同意故障诊断系统注册协议')
            return render(request, 'SignUp.html', {'email': email, 'password1': password1, 'password2': password2})
        # 创建时间记录
        created = timezone.now().date()
        hashed_password = make_password(password1)  # 对密码进行哈希处理
        account = AccountManagement(account=email, created=created, password=hashed_password)
        account.save()

        messages.success(request, '账号注册成功')
        return redirect('management:sign_up')

    return render(request, 'SignUp.html')


@csrf_exempt
def retrieve_password(request):
    if request.method == 'POST':
        email = request.POST.get('email')
        code = request.POST.get('code')
        new_password1 = request.POST.get('new_password1')
        new_password2 = request.POST.get('new_password2')
        # 校验验证码
        if request.session.get('verify_code') != code:
            messages.error(request, '验证码错误')
            return render(request, 'RetrievePassword.html')
        # 校验两次密码输入是否一致
        if new_password1 != new_password2:
            messages.error(request, '两次密码输入不一致')
            return render(request, 'RetrievePassword.html')
        # 更新密码
        account = AccountManagement.objects.filter(account=email).first()
        if account:
            account.password = make_password(new_password1)  # 使用make_password()进行哈希处理
            account.save()
            messages.success(request, '密码已更新')
            return redirect('management:retrieve_password')
        else:
            messages.error(request, '用户不存在')
            return render(request, 'RetrievePassword.html')
    else:
        email = request.GET.get('email')
        if email:
            # 检查用户是否存在
            if not AccountManagement.objects.filter(account=email).exists():
                messages.error(request, '用户不存在')
                return render(request, 'RetrievePassword.html')
            # 生成验证码
            verify_code = str(random.randint(100000, 999999))
            request.session['verify_code'] = verify_code
            request.session.set_expiry(60)  # 验证码1分钟后过期
            # 发送验证码到用户邮箱
            send_mail(
                '密码找回',
                '你的验证码是: ' + verify_code,
                '1184118137@qq.com',
                [email],
                fail_silently=False,
            )
            messages.success(request, '验证码已发送到您的邮箱')
            return render(request, 'RetrievePassword.html', {'email': email})
        return render(request, 'RetrievePassword.html')


# 给前端的哈希密码添加可分割字符方面页面缩放


def add_spaces(s, n):
    return ' '.join(s[i:i+n] for i in range(0, len(s), n))

# 在把账户数据发送到前端之前：


@csrf_exempt
def account_management(request):
    email = request.session.get('email')
    account_information = AccountManagement.objects.filter(account=email).first()
    accounts = AccountManagement.objects.all().order_by('-created')  # 获取数据库中的所有账户
    print(account_information)
    for account in accounts:
        account.password = add_spaces(account.password, 12)
    return render(request, 'AccountManagement.html', {'accounts': accounts, 'account_information': account_information})


@csrf_exempt
def fault_management(request):
    # 获取FaultManagement模型的所有对象
    fault_list = FaultManagement.objects.all()
    email = request.session.get('email')
    account_information = AccountManagement.objects.filter(account=email).first()
    # 将对象列表传递到模板中
    return render(request, 'FaultManagement.html', {'fault_list': fault_list, 'account_information': account_information
                                                    })


@csrf_exempt
def model_management(request):
    models = ModelManagement.objects.all().order_by('model_upload_time')
    email = request.session.get('email')
    account_information = AccountManagement.objects.filter(account=email).first()
    return render(request, 'ModelManagement.html', {'models': models, 'account_information': account_information})


@csrf_exempt
def retrieve_logs(request):
    logs = LogEntry.objects.all().order_by('-created')  # 通过 '-created' 参数降序获取所有的日志条目
    email = request.session.get('email')
    account_information = AccountManagement.objects.filter(account=email).first()
    return render(request, 'RetrieveLogs.html', {'logs': logs, 'account_information': account_information})


@csrf_exempt
def personal_information(request):
    email = request.session.get('email')
    account = AccountManagement.objects.filter(account=email).first()
    return render(request, 'PersonalInformation.html', {'account': account})


@csrf_exempt
def personal_information_admin(request):
    email = request.session.get('email')
    account = AccountManagement.objects.filter(account=email).first()
    return render(request, 'PersonalInformation-admin.html', {'account': account})


@csrf_exempt
def change_name(request):
    if request.method == 'POST':
        fault_id = request.POST.get('fault_id')
        new_fault_name = request.POST.get('new_fault_name')
        try:
            fault = FaultManagement.objects.get(fault_id=fault_id)
        except ObjectDoesNotExist:
            return JsonResponse({'status': 'fail', 'error': 'Fault with id {} does not exist.'.format(fault_id)})
        except ValueError:
            return JsonResponse({'status': 'fail', 'error': 'Invalid fault id: {}'.format(fault_id)})

        fault.fault_name = new_fault_name
        fault.save()

        return JsonResponse({'status': 'success'})

    return JsonResponse({'status': 'fail'})


@csrf_exempt
def change_reason(request):
    if request.method == 'POST':
        fault_id = request.POST.get('fault_id')
        new_fault_reason = request.POST.get('new_fault_reason')
        try:
            fault = FaultManagement.objects.get(fault_id=fault_id)
        except ObjectDoesNotExist:
            return JsonResponse({'status': 'fail', 'error': 'Fault with id {} does not exist.'.format(fault_id)})
        except ValueError:
            return JsonResponse({'status': 'fail', 'error': 'Invalid fault id: {}'.format(fault_id)})

        fault.fault_reason = new_fault_reason
        fault.save()

        return JsonResponse({'status': 'success'})

    return JsonResponse({'status': 'fail'})


@csrf_exempt
def change_password(request):
    if request.method == 'POST':
        account_name = request.POST.get('account')  # 在这里接收 account
        new_password = request.POST.get('new_password')
        account = AccountManagement.objects.get(account=account_name)  # 根据 account 获取用户
        account.password = make_password(new_password)  # 使用 make_password 函数进行哈希处理
        account.save()

        return JsonResponse({'status': 'success', 'hashed_password': account.password})

    return JsonResponse({'status': 'error'})


@csrf_exempt
def delete_account(request):
    if request.method == 'POST':
        account_name = request.POST.get('account_name')
        AccountManagement.objects.get(account=account_name).delete()
        return JsonResponse({'status': 'success'})
    else:
        return JsonResponse({'status': 'error'})


@csrf_exempt
def add_account(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')

        try:
            validate_email(email)
        except ValidationError:
            return JsonResponse({'success': False, 'error': '邮箱格式不正确'})

        if AccountManagement.objects.filter(account=email).exists():
            return JsonResponse({'success': False, 'error': '该邮箱已被注册'})

        if len(password) < 8 or not re.match(r'^[a-zA-Z0-9_!@#$%^&*()+=-{}[\]:;<>?,.]*$', password):
            return JsonResponse({'success': False, 'error': '密码格式不正确，请输入8位及以上的数字、字母或字符'})

        created = timezone.now().date()
        hashed_password = make_password(password)
        account = AccountManagement(account=email, created=created, password=hashed_password)
        account.save()

        return JsonResponse({'success': True})


# 个人信息页面
@csrf_exempt
def update_account_info(request):
    if request.method == 'POST':
        email = request.session.get('email')
        account = AccountManagement.objects.filter(account=email).first()

        if 'avatar' in request.FILES:  # 检查是否有文件被上传
            account.avatar = request.FILES['avatar']
            account.save()
            return JsonResponse({'status': 'success'})

        field = request.POST.get('field')
        value = request.POST.get('value')
        if account:
            if field == '用户名：':
                account.username = value
            elif field == '地址：':
                account.address = value
            elif field == '手机号：':
                account.phone_number = value
            elif field == '邮箱：':
                account.account = value
            elif field == '账号创建时间：':
                account.created = value
            elif field == '简介：':
                account.introduction = value
            account.save()

            return JsonResponse({'status': 'success'})

    return JsonResponse({'status': 'error'})


# 删除模型的操作
@csrf_exempt
def delete_model(request, model_id):
    if request.method == 'DELETE':
        try:
            model = ModelManagement.objects.get(model_id=model_id)
            model.delete()
            return JsonResponse({'status': 'success'})
        except ModelManagement.DoesNotExist:
            return JsonResponse({'status': 'not found'}, status=404)
    else:
        return JsonResponse({'status': 'bad request'}, status=400)


#添加故障
@csrf_exempt
def add_fault(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        fault_name = data.get('fault_name')
        fault_reason = data.get('fault_reason')
        new_fault = FaultManagement(fault_name=fault_name, fault_reason=fault_reason)
        new_fault.save()

        return JsonResponse({'success': True})
