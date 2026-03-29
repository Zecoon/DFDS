
from django.urls import path
from .views import *
from django.urls import include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('', sign_in, name='sign_in'),  # 设置sign_in为根URL对应的视图
    path('management/', include('management.urls')),  # 包含management的URL
    path('troubleshooting/', include('troubleshooting.urls')),  # 包含management的URL

] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
