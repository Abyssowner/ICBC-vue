<template>
    <div class="dashboard-customer-component">
      <!-- 简化的标题 -->
      <h2 class="dashboard-title">重点客户分析</h2>
      
      <div class="analysis-content">
        <!-- 客户资产分布 -->
        <div class="chart-section">
          <h3 class="section-title">客户资产分布</h3>
          <div class="chart-container" ref="assetDistChart"></div>
        </div>
        
        <!-- 客户增长趋势 -->
        <div class="chart-section">
          <h3 class="section-title">高净值客户增长趋势</h3>
          <div class="chart-container" ref="growthChart"></div>
        </div>
        
        <!-- 重点客户指标 -->
        <div class="metrics-section">
          <div class="metric-card">
            <div class="metric-value">{{ customerData.totalCount }}</div>
            <div class="metric-title">重点客户总数</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">{{ customerData.totalAssets }}亿</div>
            <div class="metric-title">管理总资产</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">{{ customerData.growthRate }}%</div>
            <div class="metric-title">年增长率</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">{{ customerData.conversionRate }}%</div>
            <div class="metric-title">转化率</div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import * as echarts from 'echarts';
  
  export default {
    name: 'DashboardCustomerAnalysis',
    data() {
      return {
        refreshTimer: null,
        assetDistChart: null,
        growthChart: null,
        customerData: {
          totalCount: 3,
          totalAssets: 425.6,
          growthRate: 18.7,
          conversionRate: 65.2
        }
      };
    },
    mounted() {
      this.initCharts();
      
      // 设置自动刷新
      this.setupAutoRefresh();
      
      // 监听窗口大小变化以调整图表
      window.addEventListener('resize', this.handleResize);
    },
    methods: {
      initCharts() {
        // 初始化资产分布图表
        this.assetDistChart = echarts.init(this.$refs.assetDistChart);
        
        const assetOption = {
          tooltip: {
            trigger: 'item',
            formatter: '{b}: {c} ({d}%)'
          },
          legend: {
            orient: 'vertical',
            right: 10,
            top: 'center',
            textStyle: {
              color: '#a0b4ff'
            }
          },
          series: [
            {
              name: '客户资产分布',
              type: 'pie',
              radius: ['40%', '70%'],
              avoidLabelOverlap: false,
              itemStyle: {
                borderRadius: 10,
                borderColor: '#0a1e36',
                borderWidth: 2
              },
              label: {
                show: true,
                color: '#e0e9ff',
                formatter: '{b}: {c}人'
              },
              emphasis: {
                label: {
                  show: true,
                  fontSize: '18',
                  fontWeight: 'bold'
                }
              },
              labelLine: {
                show: true
              },
              data: [
                { value: 2450, name: '600万-2000万' },
                { value: 620, name: '2000万-5000万' },
                { value: 135, name: '5000万-1亿' },
                { value: 51, name: '1亿以上' }
              ]
            }
          ]
        };
        
        this.assetDistChart.setOption(assetOption);
        
        // 初始化增长趋势图表
        this.growthChart = echarts.init(this.$refs.growthChart);
        
        const growthOption = {
          tooltip: {
            trigger: 'axis'
          },
          legend: {
            data: ['600万+客户数', '2000万+客户数', '1亿+客户数'],
            textStyle: {
              color: '#a0b4ff'
            }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
            axisLine: {
              lineStyle: {
                color: '#3a5795'
              }
            },
            axisLabel: {
              color: '#7fade0'
            }
          },
          yAxis: {
            type: 'value',
            axisLine: {
              lineStyle: {
                color: '#3a5795'
              }
            },
            splitLine: {
              lineStyle: {
                color: 'rgba(58, 87, 149, 0.3)'
              }
            },
            axisLabel: {
              color: '#7fade0'
            }
          },
          series: [
            {
              name: '600万+客户数',
              type: 'line',
              stack: 'Total',
              data: [320, 332, 345, 358, 372, 390, 405, 415, 425, 438, 450, 462],
              smooth: true,
              lineStyle: {
                width: 3
              },
              areaStyle: {
                opacity: 0.2
              }
            },
            {
              name: '2000万+客户数',
              type: 'line',
              stack: 'Total',
              data: [120, 125, 130, 135, 142, 148, 152, 158, 165, 170, 178, 185],
              smooth: true,
              lineStyle: {
                width: 3
              },
              areaStyle: {
                opacity: 0.2
              }
            },
            {
              name: '1亿+客户数',
              type: 'line',
              stack: 'Total',
              data: [35, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56],
              smooth: true,
              lineStyle: {
                width: 3
              },
              areaStyle: {
                opacity: 0.2
              }
            }
          ]
        };
        
        this.growthChart.setOption(growthOption);
      },
      
      setupAutoRefresh() {
        // 每5分钟刷新一次数据
        this.refreshTimer = setInterval(() => {
          this.refreshData();
        }, 5 * 60 * 1000);
      },
      
      refreshData() {
        // 这里可以添加重新获取数据的逻辑
        console.log('客户分析数据已刷新 -', new Date().toLocaleTimeString());
        
        // 添加一些随机波动以模拟数据更新
        this.customerData.totalCount = Math.floor(3800 + Math.random() * 100);
        this.customerData.totalAssets = (420 + Math.random() * 10).toFixed(1);
        this.customerData.growthRate = (18 + Math.random() * 2).toFixed(1);
        this.customerData.conversionRate = (64 + Math.random() * 3).toFixed(1);
        
        // 刷新图表
        if (this.assetDistChart && this.growthChart) {
          this.assetDistChart.setOption({
            series: [{
              data: [
                { value: Math.floor(2400 + Math.random() * 100), name: '600万-2000万' },
                { value: Math.floor(600 + Math.random() * 40), name: '2000万-5000万' },
                { value: Math.floor(130 + Math.random() * 10), name: '5000万-1亿' },
                { value: Math.floor(48 + Math.random() * 6), name: '1亿以上' }
              ]
            }]
          });
          
          this.growthChart.setOption({
            series: [{
              data: [320, 332, 345, 358, 372, 390, 405, 415, 425, 438, 450, Math.floor(460 + Math.random() * 10)]
            },{
              data: [120, 125, 130, 135, 142, 148, 152, 158, 165, 170, 178, Math.floor(183 + Math.random() * 5)]
            },{
              data: [35, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, Math.floor(55 + Math.random() * 3)]
            }]
          });
        }
      },
      
      handleResize() {
        if (this.assetDistChart) {
          this.assetDistChart.resize();
        }
        if (this.growthChart) {
          this.growthChart.resize();
        }
      }
    },
    beforeDestroy() {
      // 清除定时器
      if (this.refreshTimer) {
        clearInterval(this.refreshTimer);
      }
      
      // 移除事件监听
      window.removeEventListener('resize', this.handleResize);
      
      // 销毁图表实例
      if (this.assetDistChart) {
        this.assetDistChart.dispose();
        this.assetDistChart = null;
      }
      if (this.growthChart) {
        this.growthChart.dispose();
        this.growthChart = null;
      }
    }
  };
  </script>
  
  <style scoped>
  .dashboard-customer-component {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 15px;
    box-sizing: border-box;
    background-color: #0a1e36;
    color: #fff;
    overflow: hidden;
  }
  
  .dashboard-title {
    font-size: 24px;
    margin: 0 0 20px 0;
    text-align: center;
    color: #a0b4ff;
    font-weight: bold;
    text-shadow: 0 0 10px rgba(160, 180, 255, 0.3);
  }
  
  .analysis-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  
  .chart-section {
    flex: 1;
    background-color: rgba(16, 42, 76, 0.8);
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    padding: 15px;
    display: flex;
    flex-direction: column;
  }
  
  .section-title {
    font-size: 18px;
    margin: 0 0 15px 0;
    color: #7fade0;
    font-weight: bold;
  }
  
  .chart-container {
    flex: 1;
    min-height: 250px;
  }
  
  .metrics-section {
    display: flex;
    gap: 15px;
    height: 120px;
  }
  
  .metric-card {
    flex: 1;
    background-color: rgba(16, 42, 76, 0.8);
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    padding: 15px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
  }
  
  .metric-value {
    font-size: 28px;
    font-weight: bold;
    color: #5d7dcf;
    margin-bottom: 10px;
  }
  
  .metric-title {
    font-size: 16px;
    color: #a0b4ff;
  }
  
  @media screen and (min-width: 2560px) {
    .dashboard-title {
      font-size: 32px;
      margin-bottom: 30px;
    }
    
    .section-title {
      font-size: 24px;
      margin-bottom: 20px;
    }
    
    .chart-container {
      min-height: 300px;
    }
    
    .metrics-section {
      height: 160px;
    }
    
    .metric-value {
      font-size: 36px;
    }
    
    .metric-title {
      font-size: 20px;
    }
  }
  </style>