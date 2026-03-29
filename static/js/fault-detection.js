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
    var resultName = $('#result-name-input').val();  // 获取模型名称

    var jsonData = JSON.stringify({resultName: resultName, data: data});  // 将模型名称与数据一起打包

    $.ajax({
        url: '/troubleshooting/diagnose/',
        method: 'POST',
        data: jsonData,
        contentType: 'application/json',
        success: function(response) {
        if (response.status === 'success') {
            // Start polling
            poll(resultName);
        }},
        error: function(error) {
            // Handle error
        }
    });
});

function poll(resultName) {
    showSpinner()
  $.get('/troubleshooting/check_diagnose_result/', {result_name: resultName}, function(data) {
    if (data.status === 'success') {
      $('#result-download-link').attr('href', data.result_file_url);
      hideSpinner()
      $('#fault-detection-modal').modal('show');

    } else {
      // If model is not yet ready, wait 5 seconds and poll again
      setTimeout(function() {poll(resultName);}, 5000);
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

