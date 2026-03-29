$(document).ready(function () {
    $.getJSON(window.location.href, function (data) {
        let failureCanvas = document.getElementById('Failure-ratio-graph');
        failureCanvas.style.width = '100%';
        failureCanvas.style.height = '65vh';
        failureCanvas.width = failureCanvas.offsetWidth;
        failureCanvas.height = failureCanvas.offsetHeight;
        let failureChart = echarts.init(failureCanvas, null, {devicePixelRatio: window.devicePixelRatio});
        var failureOption = {
            title: {
                text: '故障占比图',
                left: 'center',
                textStyle: {
                    fontSize: 30 // 设置字体大小为18
                },
                padding: [20, 0, 0, 0] // 设置上方间距为10
            },
            tooltip: {
                trigger: 'item'
            },
            legend: {
                orient: 'horizontal',
                top: 'bottom',
            },
            toolbox: {
                feature: {
                    saveAsImage: {},
                    restore: {},
                }
            },

            series: [{
                type: 'pie',
                radius: '50%',    // 设置为环形图
                center: ['50%', '50%'],
                data: data.class_counts_chart,
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                },
                label: {
                    show: true,
                    formatter: '{b} : {c} ({d}%)'  // b, c, d分别表示数据名，数据值和百分比
                }
            }]
        };
        failureChart.setOption(failureOption);
    });
});

$(document).ready(function () {
    // 使用 Ajax 从服务器获取数据
    $.getJSON(window.location.href, function (data) {
        // 获取 canvas 元素并设置其尺寸
        let featureCanvas = document.getElementById('Feature-importance-diagram');
        featureCanvas.style.width = '100%';
        featureCanvas.style.height = '65vh';  // 设定一个高度为视口高度60%
        featureCanvas.width = featureCanvas.offsetWidth;
        featureCanvas.height = featureCanvas.offsetHeight;
        // 在 canvas 尺寸设置完毕后，初始化图表
        let featureChart = echarts.init(featureCanvas, null, {devicePixelRatio: window.devicePixelRatio});
        // 设置图表的配置项和数据
        var featureOption = {
            title: {
                text: '特征重要性',
                left: 'center',
                textStyle: {
                    color: '#333',
                    fontSize: 30
                }
            },
            tooltip: {
                trigger: 'axis',
                axisPointer: {
                    type: 'shadow'
                }
            },
            grid: {
                top: '10%',
                left: '2%',
                right: '2%',
                bottom: '1%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: data.feature_importance.map(function (item) { return item[0]; }),
                axisLabel: {
                    interval: 0,
                    rotate: 45
                },
                axisTick: {
                    alignWithLabel: true
                }
            },
            yAxis: {
                type: 'value'
            },
            dataZoom: [
                {
                    type: 'inside'
                },
                {
                    type: 'slider',
                    height: 15, // 设置滑动条的高度为10px
                }
            ],
            toolbox: {
                feature: {
                    saveAsImage: {},
                    magicType: {type: ['line', 'bar']},
                    restore: {},
                }
            },
            series: [{
                name: '特征重要性',
                type: 'bar',
                data: data.feature_importance.map(function (item) { return item[1]; }),
                itemStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                        offset: 0, color: '#83bff6'
                    }, {
                        offset: 0.5, color: '#188df0'
                    }, {
                        offset: 1, color: '#188df0'
                    }])
                }
            }]
        };
        featureChart.setOption(featureOption);

        window.addEventListener('resize', function () {
            featureChart.resize();
        });
    });
});
$(document).ready(function () {
    // 使用 Ajax 从服务器获取数据
    $.getJSON(window.location.href, function (data) {
        // 省略了原本的图表代码...

        data.boxplot_data.forEach(function(item, index) {
            var feature = item['feature'];
            var boxplotData = item['boxplot_data'];

            // 获取 canvas 元素并设置其尺寸
            let boxplotCanvas = document.getElementById(`Feature-important-boxplots-${index+1}`);
            boxplotCanvas.style.width = '100%';
            boxplotCanvas.style.height = '65vh';  // 设定一个高度为视口高度60%
            boxplotCanvas.width = boxplotCanvas.offsetWidth;
            boxplotCanvas.height = boxplotCanvas.offsetHeight;
            // 在 canvas 尺寸设置完毕后，初始化图表
            let boxplotChart = echarts.init(boxplotCanvas, null, {devicePixelRatio: window.devicePixelRatio});
            // 设置图表的配置项和数据
            var boxplotOption = {
                title: {
                    text: `第${index+1}重要特征箱线图（${feature}）`,
                    left: 'center',
                    textStyle: {
                        color: '#333',
                        fontSize: 30
                    }
                },
                tooltip: {
                    trigger: 'item',
                    axisPointer: {
                        type: 'shadow'
                    }
                },
                grid: {
                    top: '10%',
                    left: '2%',
                    right: '2%',
                    bottom: '1%',
                    containLabel: true
                },
                xAxis: {
                    type: 'category',
                    data: boxplotData.map(function (item) { return item.label; }),  // 使用预测类别作为 x 轴的数据
                },
                yAxis: {
                    type: 'value'
                },
                toolbox: {
                    feature: {
                        saveAsImage: {},
                        restore: {},
                    }
                },
                series: [{
                    name: feature,
                    type: 'boxplot',
                    data: boxplotData.map(function (item) { return item.data; }),  // 用于绘制箱线图的数据
                }]
            };
            boxplotChart.setOption(boxplotOption);

            window.addEventListener('resize', function () {
                boxplotChart.resize();
            });
        });
    });
});

$(document).ready(function () {
    $.getJSON(window.location.href, function (data) {
        // 获取 canvas 元素并设置其尺寸
        let historyCanvas = document.getElementById('history-diagram');
        historyCanvas.style.width = '100%';
        historyCanvas.style.height = '65vh';
        historyCanvas.width = historyCanvas.offsetWidth;
        historyCanvas.height = historyCanvas.offsetHeight;

        // 在 canvas 尺寸设置完毕后，初始化图表
        let historyChart = echarts.init(historyCanvas, null, {devicePixelRatio: window.devicePixelRatio});

        // 解析数据
        let class_data = {}
        for (let i = 0; i < 6; i++) {
            class_data[i] = {
                name: `Class ${i}`,
                type: 'line',
                data: [],
            };
        }

        for (let diagnosis_index in data.history_counts) {
            for (let i = 0; i < 6; i++) {
                class_data[i].data.push([parseInt(diagnosis_index), data.history_counts[diagnosis_index][i]]);
            }
        }

        // 设置图表的配置项和数据
        var historyOption = {
            title: {
                text: '历史数据统计',
                left: 'center',
                textStyle: {
                    color: '#333',
                    fontSize: 30
                }
            },
            tooltip: {
                trigger: 'item',
            },

            legend: {
                data: Object.keys(class_data).map(function (key) { return class_data[key].name; }),
                orient: 'horizontal',
                top: 'bottom',

            },
            grid: {
                top: '10%',
                left: '2%',
                right: '2%',
                bottom: '4%',
                containLabel: true
            },
            toolbox: {
                feature: {
                    saveAsImage: {},
                    restore: {},
                }
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                axisLabel: {
                    formatter: function (value, index) {
                        return `诊断${parseInt(value)+1}`;
                    }
                },
                splitLine: {
                    show: false
                }
            },
            yAxis: {
                type: 'value'
            },
            series: Object.values(class_data),
        };
        historyChart.setOption(historyOption);

        window.addEventListener('resize', function () {
            historyChart.resize();
        });
    });
});




