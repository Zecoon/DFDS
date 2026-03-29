
from django.urls import path
from .views import *
app_name = 'management'  # 设置应用程序命名空间

urlpatterns = [
    path('account_management/', account_management, name='account_management'),
    path('fault_management/', fault_management, name='fault_management'),
    path('model_management/', model_management, name='model_management'),
    path('retrieve_logs/', retrieve_logs, name='retrieve_logs'),
    path('change_name/', change_name, name='change_name'),
    path('change_reason/', change_reason, name='change_reason'),
    path('change_password/', change_password, name='change_password'),
    path('delete_account/', delete_account, name='delete_account'),
    path('sign_up/', sign_up, name='sign_up'),
    path('retrieve_password/', retrieve_password, name='retrieve_password'),
    path('add_account/', add_account, name='add_account'),
    path('add_fault/', add_fault, name='add_fault'),
    path('personal_information/', personal_information, name='personal_information'),
    path('personal_information_admin/', personal_information_admin, name='personal_information_admin'),
    path('update_account_info/', update_account_info, name='update_account_info'),
    path('models/<int:model_id>/', delete_model, name='delete_model'),

]
