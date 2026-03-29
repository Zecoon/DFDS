
from django.urls import path
from .views import *
app_name = 'troubleshooting'  # 设置应用程序命名空间

urlpatterns = [
    path('fault_visualization/', fault_visualization, name='fault_visualization'),
    path('model_train/', model_train, name='model_train'),
    path('fault_detection/', fault_detection, name='fault_detection'),
    path('train_model/', train_model, name='train_model'),
    path('check_model_training/', check_model_training, name='check_model_training'),
    path('diagnose/', diagnose, name='diagnose'),
    path('check_diagnose_result/', check_diagnose_result, name='check_diagnose_result'),

    ]
