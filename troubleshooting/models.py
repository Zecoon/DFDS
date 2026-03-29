from django.db import models
from management.models import AccountManagement


def file_size(value):
    try:
        return round(value.size / 1024, 2)
    except FileNotFoundError:
        return 0  # return 0 if file not found


class ModelManagement(models.Model):  # 模型管理
    account = models.ForeignKey(AccountManagement, null=True, blank=True, on_delete=models.CASCADE)
    model_id = models.AutoField(primary_key=True)
    model_name = models.CharField(max_length=45, null=True)
    model_size = models.CharField(max_length=45, null=True)
    model_upload_time = models.DateTimeField(auto_now_add=True)
    model_file = models.FileField(upload_to='models/', null=True, blank=True)

    def get_model_size_kb(self):
        return file_size(self.model_file)

    class Meta:
        db_table = 'model_management'


class DiagnosisResult(models.Model):  # 诊断结果
    account = models.ForeignKey(AccountManagement, null=True, blank=True, on_delete=models.CASCADE)
    result_name = models.CharField(max_length=45, null=True)
    diagnosis_time = models.DateTimeField(auto_now_add=True)
    file_size = models.CharField(max_length=45, null=True)
    file_path = models.FileField(upload_to='diagnosis_results/', null=True, blank=True)
    result_label = models.IntegerField(choices=[(i, f"Class {i}") for i in range(6)], default=0)
    feature_importance = models.JSONField(default=dict)
    class_result_counts = models.JSONField(default=dict)  # 新增字段

    class Meta:
        db_table = 'diagnosis_results'
