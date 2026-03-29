import logging
from logging import Handler


class LoggingMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response
        self.logger = logging.getLogger(__name__)  # 创建一个logger

    def __call__(self, request):
        # 在这里，你可以获取IP地址和User-Agent，并添加到日志中
        ip = request.META.get('REMOTE_ADDR')
        user_agent = request.META.get('HTTP_USER_AGENT')
        extra = {
            'ip': ip,
            'user_agent': user_agent
        }
        self.logger.info('Request received', extra=extra)
        response = self.get_response(request)
        return response


class DatabaseLogHandler(Handler):
    def emit(self, record):
        from .models import LogEntry
        try:
            LogEntry.objects.create(
                level=record.levelname,
                message=record.getMessage(),
                path=record.pathname,
                function=record.funcName,
                ip=getattr(record, 'ip', ''),  # 此时刚创建，无法访问ip，提供默认值
                user_agent=getattr(record, 'user_agent', '')  # 提供默认值
            )
        except:
            pass
