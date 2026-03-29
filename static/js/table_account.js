function parseDateString(dateStr) {
    if (dateStr === "None") {
        return null;
    }

    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    let [month, day, yearTime] = dateStr.split(' ');
    let [year, time, period] = yearTime.split(',');
    time = time.split(':');
    if (period === "p.m.") {
        time[0] = (parseInt(time[0]) + 12).toString();
    }

    let monthNumber = (months.indexOf(month) + 1).toString();
    if (monthNumber.length === 1) {
        monthNumber = '0' + monthNumber;
    }

    return new Date([year, monthNumber, day].join('-') + ' ' + time.join(':'));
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

"dom": "<'row'<'col-sm-12 myCustomTopBar1'><'col-sm-12 myCustomTopBar2'>>" +
       "<'row'<'col-sm-12 col-md-6'l><'col-sm-12'tr>>" +
       "<'row'<'col-sm-12 col-md-5'i><'col-sm-12 col-md-7'p>>",



        initComplete: function() {
            // 当DataTables初始化完成后，设置事件监听器
            // 每页显示数目选择

            $('#page-length').on('change', function() {
                table.page.len(this.value).draw();
            });
            // 账号搜索
            $('#search-account').on('keyup', function() {
                table.columns(1).search(this.value).draw();
            });

            // 创建时间筛选
            $('#create-time-start, #create-time-end').on('change', function() {
                table.draw();
            });

            // 上次登入时间筛选
            $('#login-time-start, #login-time-end').on('change', function() {
                table.draw();
            });
        }
    });

    // 设置筛选函数
$.fn.dataTable.ext.search.push(
    function(settings, data, dataIndex) {
        var createTimeStart = new Date($('#create-time-start').val());
        var createTimeEnd = new Date($('#create-time-end').val());
        var loginTimeStart = new Date($('#login-time-start').val());
        var loginTimeEnd = new Date($('#login-time-end').val());
        var createTime = new Date(data[2]); // 创建时间在第三列
        var loginTime = parseDateString(data[3]); // 上次登录时间在第四列

        // 检查创建时间是否在指定范围内
        if (!isNaN(createTimeStart.getTime()) && createTime < createTimeStart) {
            return false;
        }
        if (!isNaN(createTimeEnd.getTime()) && createTime > createTimeEnd) {
            return false;
        }

        // 检查上次登录时间是否在指定范围内
        if (loginTime === null) {
            // 如果 "上次登入时间" 是 "None"，并且用户选择了一个筛选区间，假定 "None" 不在此区间内
            if (!isNaN(loginTimeStart.getTime()) || !isNaN(loginTimeEnd.getTime())) {
                return false;
            }
        } else {
            if (!isNaN(loginTimeStart.getTime()) && loginTime < loginTimeStart) {
                return false;
            }
            if (!isNaN(loginTimeEnd.getTime()) && loginTime > loginTimeEnd) {
                return false;
            }
        }

        return true;
    }
);

    // 初始化日期选择器
$('.datepicker').datepicker({
        dateFormat: "yy-mm-dd"
    });
});
