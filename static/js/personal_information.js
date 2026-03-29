$(document).ready(function() {
    $('.information-item a').click(function(e) {
        e.preventDefault();

        var fieldName = $(this).find('span').text();
        var fieldValue = $(this).next().text();

        $('#edit-field-name').val(fieldName);
        $('#edit-field-value').val(fieldValue);

        $('#editModal').modal('show');
    });
        $('#close-button0').click(function() {
            $('#editModal').modal('hide');
        });
        $('#close-button1').click(function() {
            $('#editModal').modal('hide');
        });

    $('#save-changes').click(function() {
        var fieldName = $('#edit-field-name').val();
        var fieldValue = $('#edit-field-value').val();

        $(".information-item:contains('" + fieldName + "') span:last").text(fieldValue);

        $('#editModal').modal('hide');
    });
// 获取所有可编辑的信息行
let editableItems = document.querySelectorAll('.information-item');

// 给每一行添加点击事件
editableItems.forEach((item) => {
    item.addEventListener('click', (event) => {
        event.preventDefault();
        // 获取字段名和值
        let fieldName = item.querySelector('a span').innerText;
        let fieldValue = item.querySelector('span:nth-child(2)').innerText;

        // 检查是否是邮箱或账号创建时间
        let isDisabled = (fieldName === '邮箱：' || fieldName === '账号创建时间：');

        // 把获取到的字段名和值填充到模态框中
        document.querySelector('#edit-field-name').value = fieldName;
        document.querySelector('#edit-field-value').value = fieldValue;
        document.querySelector('#edit-field-value').disabled = isDisabled;

        // 打开模态框
        $('#editModal').modal('show');
    });
});

// 保存修改
document.querySelector('#save-changes').addEventListener('click', (event) => {
    // 获取模态框中的值
    let newValue = document.querySelector('#edit-field-value').value;

    // 修改原始信息行的值
    let currentFieldName = document.querySelector('#edit-field-name').value;
    document.querySelector(`.information-item:contains('${currentFieldName}') span:nth-child(2)`).innerText = newValue;

    // 关闭模态框
    $('#editModal').modal('hide');
});


$("#save-changes").click(function(){
    var field = $("#edit-field-name").val();
    var value = $("#edit-field-value").val();

    $.ajax({
        url: '/management/update_account_info/',
        type: 'POST',
        data: {
            'field': field,
            'value': value
        },
        success: function(response){

            location.reload();
        },
        error: function(error){

            console.log(error);
        }
    });
});

});
$(document).ready(function() {
    $('input[name="avatar"]').change(function() {
        // 选中文件后的逻辑处理代码
        var fileName = $(this).val().split('\\').pop();
        // 显示文件名或其他操作
    });
});


$(document).ready(function() {
    let cropper;
// 当文件输入改变时，预览图片并打开裁剪模态框
$('#file-input').on('change', function(e) {
    let file = e.target.files[0];
    let url = URL.createObjectURL(file);
    $('#crop-image').attr('src', url);
    $('#crop-modal').modal('show');

    if (cropper) {
        cropper.destroy();
    }
    cropper = new Cropper(document.getElementById('crop-image'), {
        aspectRatio: 1,
        viewMode: 1,
        cropBoxResizable: true,
        autoCropArea: 0.8
    });
});

// 裁剪并上传图片
$('#crop-and-upload').on('click', function() {
    cropper.getCroppedCanvas().toBlob(function(blob) {
        let formData = new FormData();
        formData.append('csrfmiddlewaretoken', $('input[name="csrfmiddlewaretoken"]').val());
        formData.append('avatar', blob);

        $.ajax({
            url: '/management/update_account_info/',
            method: 'POST',
            data: formData,
            processData: false,
            contentType: false,
            success: function() {
                alert('上传成功');
                location.reload();  // 刷新页面
                $('#crop-modal').modal('hide');
            },
            error: function() {
                alert('上传失败');
            }
        });
    });
});

});