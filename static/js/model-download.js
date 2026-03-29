$(document).ready(function() {
var table = $('.table').DataTable({
"destroy": true,
    "paging": true,
    "info": true,
    "searching": true,
    "lengthChange": false,
    "pageLength": 9,
    "pagingType": "full_numbers",
    // "autoWidth": false, // 设置为false以使DataTable自动调整列宽
    "language": {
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
    },

        "dom": "<'row'<'col-sm-12 myCustomTopBar'><'col-sm-12 myCustomTopBar'>>" +
               "<'row'<'col-sm-12 col-md-6'l><'col-sm-12'tr>>" +
               "<'row'<'col-sm-12'i><'col-sm-12'p>>",

        } );

    // 模型下载框框
    $('.table').on('click', '#download-button', function() {
        $('#confirmModal-Download').modal('show');
    });

    $('#downloadButton0').click(function() {
        $('#confirmModal-Download').modal('hide');
    });
    $('#downloadButton1').click(function() {
        $('#confirmModal-Download').modal('hide');
    });

    // 模型删除框
    $('.table').on('click', '#delete-button', function() {
        $('#confirmModal-model').modal('show');
    });
    $('#cancelButton-model0').click(function() {
        $('#confirmModal-model').modal('hide');
    });
    $('#cancelButton-model1').click(function() {
        $('#confirmModal-model').modal('hide');
    });


// 模型下载获取对应行数据对应的主键
$('.table').on('click', '#download-button', function(event) {
    const row = $(this).closest('tr');
    const id = row.data('id');
    const url = $(this).data('url');

    const modal = $('#confirmModal-Download');
    modal.data('id', id);
    modal.data('url', url);

    $('#confirmModal-Download').modal('show');
});

// 点击确认下载操作，点击了就下载
$('#confirmDownload').click(function() {
    const modal = $('#confirmModal-Download');
    const id = modal.data('id');
    const url = modal.data('url');

    window.location.href = url;

    $('#confirmModal-Download').modal('hide');
});

// 模型删除获取对应行数据对应的主键，方便后续点击删除
$('.table').on('click', '#delete-button', function(event) {
    const row = $(this).closest('tr');
    const id = row.data('id');

    const modal = $('#confirmModal-model');
    modal.data('id', id);
    modal.data('row', row.attr('id'));

    $('#confirmModal-model').modal('show');
});

// 点击删除事件
$('#confirmDelete-model').click(function() {
    const modal = $('#confirmModal-model');
    const id = modal.data('id');

    fetch(`/management/models/${id}/`, {
        method: 'DELETE',
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        $('#confirmModal-model').modal('hide');
        location.reload();
    })
    .catch(e => console.log('There was a problem with the request: ' + e.message));
});


    } );