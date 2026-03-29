$(document).ready(function() {



    // 账户删除框框
    $('.delete-button-account').click(function() {
        $('#confirmModal-account').modal('show');
    });
    $('#cancelButton-account0').click(function() {
        $('#confirmModal-account').modal('hide');
    });
    $('#cancelButton-account1').click(function() {
        $('#confirmModal-account').modal('hide');
    });


// 修改密码框
    $('.changepassword-button').click(function() {
        $('#changePasswordModal').modal('show');
    });
    $('#changePasswordModal0').click(function() {
        $('#changePasswordModal').modal('hide');
    });
    $('#changePasswordModal1').click(function() {
        $('#changePasswordModal').modal('hide');
    });
    $('#passwordChangeButton-message1').click(function() {
    $('#messageModal').modal('hide');
    });
    $('#passwordChangeButton-message2').click(function() {
        $('#messageModal').modal('hide');
    });

    // 修改故障名称框
    $('.change-name').click(function() {
        $('#nameModal').modal('show');
    });
    $('#nameModal0').click(function() {
        $('#nameModal').modal('hide');
    });
    $('#nameModal1').click(function() {
        $('#nameModal').modal('hide');
    });


    // 添加原因
    $('.add-reason').click(function() {
        $('#reasonModal').modal('show');
    });
    $('#reasonModal0').click(function() {
        $('#reasonModal').modal('hide');
    });
    $('#reasonModal1').click(function() {
        $('#reasonModal').modal('hide');
    });

    // 模型训练模态框
    $('#train-close-button').click(function() {
        $('#model-trained-modal').modal('hide');
    });
    // 模型诊断框
    $('#fault-detection-close-button').click(function() {
        $('#fault-detection-modal').modal('hide');
    });
});


// 删除账户
var account_name;
var account_row;

function deleteAccount(button) {
    var accountCell = $(button).closest('tr').children().eq(1); // 获取账号所在的单元格，这里账号是在第二列
    account_name = accountCell.text(); // 获取账号
    account_row = $(button).closest('tr'); // 获取当前行
    $("#confirmModal-account").modal('show');
}

function confirmDelete() {
    $.ajax({
        url: '/management/delete_account/',
        data: {
            'account_name': account_name, // 这里传递的是账号
        },
        type: 'POST',
        success: function(response) {
            if (response['status'] == 'success') {
                // 在这里删除这一行
                account_row.remove();
                $("#confirmModal-account").modal('hide');
            }
        }
    });
}


// 可以给保存新名称的按钮绑定点击事件，获取输入的新名称
$(document).ready(function() {
        $('#logModal').on('show.bs.modal', function (event) {
            var button = $(event.relatedTarget);
            var log = button.data('log');
            var modal = $(this);
            modal.find('.modal-body').html(log);
        });
    });

//添加故障原因
var reasonCell;
var faultId;

function changeReason(button) {
    var faultIdCell = button.parentNode.querySelector('th'); // 获取包含faultId的单元格
    faultId = faultIdCell.textContent.trim();
    reasonCell = button.previousElementSibling;
    document.getElementById("reasonInput").value = reasonCell.innerText;
    $("#reasonModal").modal('show');
}

function applyReasonChange() {
    var newFaultReason= document.getElementById("reasonInput").value;
    $.ajax({
        url: '/management/change_reason/',
        data: {
            'fault_id': faultId,
            'new_fault_reason': newFaultReason
        },
        type: 'POST',
        success: function(response) {
            if (response['status'] == 'success') {
                reasonCell.innerText = newFaultReason;
                $("#reasonModal").modal('hide');
            }
        }
    });
}


var nameCell;


function changeName(button) {
    var faultIdCell = button.parentNode.querySelector('th'); // 获取包含faultId的单元格
    faultId = faultIdCell.textContent.trim();
    nameCell = button.previousElementSibling;
    document.getElementById("nameInput").value = nameCell.innerText;
    $("#nameModal").modal('show');
}


//修改模型名称
function applyNameChange() {
    var newFaultName = document.getElementById("nameInput").value;
    $.ajax({
        url: '/management/change_name/',
        data: {
            'fault_id': faultId,
            'new_fault_name': newFaultName
        },
        type: 'POST',
        success: function(response) {
            if (response['status'] == 'success') {
                nameCell.innerText = newFaultName;
                $("#nameModal").modal('hide');
            }
        }
    });
}

$(document).ready(function() {
    // 加载表格
    // ...

    // 绑定模态框点击事件
    bindChangePasswordEvent();

    // 分页切换后重新绑定模态框点击事件
    $('#accountTable').on('draw.dt', function() {
        bindChangePasswordEvent();
    });
});


//修改密码
var change_account;
function bindChangePasswordEvent() {
    $('.changepassword-button').click(function() {
        var accountCell = $(this).closest('tr').children().eq(1); // 获取账号所在的单元格，这里账号是在第二列
        change_account = accountCell.text().trim(); // 获取账号

        $("#changePasswordModal").modal('show');
    });
}


function isPasswordValid(password) {
    // 使用正则表达式检查密码是否至少有8个字符，且包含数字、字母或其他字符
    var regex = /^[\w\W]{8,}$/;
    return regex.test(password);
}

function applyPasswordChange() {
    var newPassword = document.getElementById("newPassword").value;
    if (!isPasswordValid(newPassword)) {
        $('#messageModal .modal-body').text('密码至少需要8个字符，且可以包含数字、字母或其他字符');
        $('#messageModal').modal('show');
        return;
    }

    $.ajax({
        url: '/management/change_password/',
        data: {
            'account': change_account,
            'new_password': newPassword
        },
        type: 'POST',
        success: function(response) {
            if (response['status'] == 'success') {
            $('.changepassword-button').filter(function() {
                    return $(this).closest('tr').children().eq(1).text().trim() === change_account;
                }).closest('tr').find('.word-break.password').text(response['hashed_password']);
                $("#changePasswordModal").modal('hide');
            }
        }
    });
}




function applyAddAccount() {
    var email = document.getElementById("email").value;
    var password = document.getElementById("password").value;

    if (!isPasswordValid(password)) {
        $('#messageModal .modal-body').text('密码至少需要8个字符，且可以包含数字、字母或其他字符');
        $('#messageModal').modal('show');
        return;
    }

    $.ajax({
        url: '/management/add_account/',
        data: {
            'email': email,
            'password': password
        },
        type: 'POST',
        success: function(response) {
            if (response['status'] == 'success') {
                // 这里可以添加代码来更新表格，显示新添加的账户
                $("#addAccountModal").modal('hide');
            }
        }
    });
}

$('.add-button-account').click(function() {
    // 清空输入框
    document.getElementById("email").value = '';
    document.getElementById("password").value = '';

    $('#addAccountModal').modal('show');
});




