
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
        "dom": "<'row'<'col-sm-12 myCustomTopBar'>>" +
        "<'row'<'col-sm-12'tr>>" +
        "<'row'<'col-sm-12'i><'col-sm-12'p>>",

        initComplete: function() {
            // 当DataTables初始化完成后，设置事件监听器
            // 每页显示数目选择

            $('#page-length').on('change', function() {
                table.page.len(this.value).draw();
            });
            // 故障名称搜索
            $('#search-name').on('keyup', function() {
                table.columns(1).search(this.value).draw();
            });
            // 故障原因搜索
            $('#search-reason').on('keyup', function() {
                table.columns(3).search(this.value).draw();
            });
        }
    });
});
