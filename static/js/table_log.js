
function convertDateString(dateString) {
    // dateString format: "June 29, 2023, 1:14 p.m."
    // replace " p.m." with " PM" and " a.m." with " AM"
    var newDateString = dateString.replace(" p.m.", " PM").replace(" a.m.", " AM");

    // parse the date string into a Date object
    var dateObject = new Date(newDateString);

    // if the date string couldn't be parsed, return null
    if (isNaN(dateObject.getTime())) {
        return null;
    }

    return dateObject;
}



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


    initComplete: function() {
        // 当DataTables初始化完成后，设置事件监听器
        // 每页显示数目选择
        $('#page-length').on('change', function() {
            table.page.len(this.value).draw();
        });

        // 创建时间筛选
        $('#create-time-start, #create-time-end').on('change', function() {
            table.draw();
        });

        // 日志级别筛选
        $('#level').on('change', function() {
            table.columns(2).search(this.value).draw();
        });

        // 日志内容搜索
        $('#search-log').on('keyup', function() {
            table.columns(3).search(this.value).draw();
        });
        // 路径搜索
        $('#search-path').on('keyup', function() {
            table.columns(4).search(this.value).draw();
        });
        // ip搜索
        $('#search-ip').on('keyup', function() {
            table.columns(5).search(this.value).draw();
        });


    }
});

// 设置筛选函数
$.fn.dataTable.ext.search.push(
    function(settings, data, dataIndex) {
        var createTimeStart = $('#create-time-start').datepicker('getDate');
        var createTimeEnd = $('#create-time-end').datepicker('getDate');
        var createTime = convertDateString(data[1]); // 创建时间在第二列

        // 检查创建时间是否在指定范围内
        if (
            (createTimeStart && createTime < createTimeStart) ||
            (createTimeEnd && createTime > createTimeEnd)
        ) {
            return false;
        }

        return true;
    }
);


    // 初始化日期选择器
$(document).ready(function() {
    $('.datepicker').datepicker({
        dateFormat: "yy-mm-dd"
    });
});

});




// 显示详细日志
$('.table').on('click', '.view-log', function()  {
    $('.view-log').click(function() {
        // 获取数据
        var logData = $(this).data('log');

        // 清除现有的数据
        $('#logModalBody').empty();

        // 将数据添加到模态框
        $('#logModalBody').append(logData);

        // 打开模态框
        $('#logModal').modal('show');
    });

    $('#logModal0').click(function() {
        $('#logModal').modal('hide');
    });
    $('#logModal1').click(function() {
        $('#logModal').modal('hide');
    });
});