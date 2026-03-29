$(document).ready(function() {
    var $fileInput = $('#csv-file-input');
    var $csvTable = $('#csv-table');
    var dataTable;

    // 点击上传按钮时，触发文件输入的点击事件
    $('#upload-button').on('click', function() {
        $fileInput.click();
    });
    // 文件输入变化时处理文件
    $fileInput.on('change', function() {
        handleFile(this.files[0]);
    });

    // 处理文件
    function handleFile(file) {
        if (!file) {
            return;
        }
        var reader = new FileReader();
        reader.onload = function(e) {
            var contents = e.target.result;
            var lines = contents.split('\n');
            var data = lines.map(function(line) {
                return line.split(',');
            });
    // 计算最大的列数
            var maxColumns = Math.max.apply(null, data.map(function(row) {
                return row.length;
            }));

            // 如果某行的列数不足，添加空值
            data.forEach(function(row) {
                while (row.length < maxColumns) {
                    row.push('');
                }
            });
            if (dataTable) {
                dataTable.destroy();
            }

            dataTable = $csvTable.DataTable({
                data: data.slice(1),  // Excluding header
                columns: data[0].map(function(header) {
                    return { title: header,width: '120px' };
                }),
                autoWidth: false,
                "pageLength": 10,
                "destroy": true,
                    "paging": true,
                    "info": true,
                    "searching": false,
                    "lengthChange": false,
                "language": {
                    "lengthMenu": "显示 _MENU_ 条记录每页",
                    "zeroRecords": "没有找到记录",
                    "info": "显示第 _PAGE_ 页，共 _PAGES_ 页",
                    "infoEmpty": "没有可用的数据",
                    "infoFiltered": "(filtered from _MAX_ total records)",
                    "paginate": {
                        "first": "首页",
                        "previous": "上一页",
                        "next": "下一页",
                        "last": "末页"
                    }
                }
            });
        };
        reader.readAsText(file);
    }


$('#submit-button').on('click', function() {
    var columnNames = dataTable.columns().header().toArray().map(function(head) {return $(head).html();});
    var data = dataTable.rows().data().toArray().map(function(row) {
        var obj = {};
        for (var i = 0; i < row.length; i++) {
            obj[columnNames[i]] = row[i];
        }
        return obj;
    });

    var modelName = $('#models-name-input').val();  // 获取模型名称
    var jsonData = JSON.stringify({modelName: modelName, data: data});  // 将模型名称与数据一起打包

    $.ajax({
        url: '/troubleshooting/train_model/',
        method: 'POST',
        data: jsonData,
        contentType: 'application/json',
        success: function(response) {
            if (response.status === 'success') {
                // Start polling
                poll(modelName);
            } else if (response.status === 'error') {
                // 设置错误信息
                $('#errorModalMessage').text(response.message+"可能行尾有换行符，请上传规范的csv文件");
                // 显示模态框
                $('#errorModal').modal('show');
            }
        },
        error: function(error) {
            // Handle error
            // 你可以在这里再加一些处理代码，例如显示一个模态错误对话框，告诉用户请求失败了
            $('#errorModalMessage').text("An unexpected error occurred. Please try again.");
            $('#errorModal').modal('show');
        }
    });
});

function poll(model_name) {
    showSpinner()
  $.get('/troubleshooting/check_model_training/', {model_name: model_name}, function(data) {
    if (data.status === 'success') {
      $('#model-download-link').attr('href', data.model_file_url);
      hideSpinner()
      $('#model-trained-modal').modal('show');

    } else {
      // If model is not yet ready, wait 5 seconds and poll again
      setTimeout(function() {poll(model_name);}, 5000);
    }

  });
}

function showSpinner() {
    $('#spinner').show();
}

function hideSpinner() {
    $('#spinner').hide();
}




});
