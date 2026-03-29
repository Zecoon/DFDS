from django.contrib.auth import login
from django.http import HttpResponseRedirect
from django.shortcuts import render, redirect
from django.contrib.auth.hashers import check_password
from management.models import AccountManagement
from django.views.decorators.csrf import csrf_exempt


@csrf_exempt
def sign_in(request):
    if request.method == 'POST':
        email = request.POST.get('email')
        password = request.POST.get('password')
        remember = request.POST.get('remember')  # 获取记住用户名复选框的值
        account = AccountManagement.objects.filter(account=email).first()  # 获取用户对象
        if account is not None and check_password(password, account.password):  # 验证密码
            login(request, account)
            request.session['email'] = email
            if remember:  # 如果用户选择记住用户名，将用户名保存到cookie中
                response = HttpResponseRedirect(request.GET.get('next', '/'))  # 用于后续设置cookie
                response.set_cookie('remember_email', email, max_age=365*24*60*60)  # 设置cookie的有效期为1年
                if account.is_admin:
                    response['Location'] = 'management:fault_management'
                else:
                    response['Location'] = 'user:dashboard'  # 修改为用户界面的URL名称
                return response
            else:
                if account.is_admin:
                    return redirect('management:fault_management')
                else:
                    return redirect('troubleshooting:fault_visualization')  # 修改为用户界面的URL名称!!!!
        else:
            return render(request, 'SignIn.html', {'email': email, 'password': password, 'error': '用户名或密码错误'})
    remember_email = request.COOKIES.get('remember_email', '')  # 从cookie中获取记住的用户名
    return render(request, 'SignIn.html', {'email': remember_email})
