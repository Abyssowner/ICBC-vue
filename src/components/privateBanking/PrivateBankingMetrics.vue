<template>
  <div class="metrics-container">
    <h2 v-if="title" class="section-title">{{ title }}</h2>
    
    <div class="charts-layout">
      <!-- 第一行：客户数量和资产规模 -->
      <div class="charts-row top-row">
        <div class="chart-section">
          <h3 class="chart-title">客户发展</h3>
          
          <!-- 添加客户数据摘要 -->
          <div class="data-summary">
            <div class="summary-item">
              <div class="summary-value">{{ currentCustomerCount }}</div>
              <div class="summary-label">客户规模</div>
              <!-- 添加排名显示 -->
              <div v-if="showRankings" class="ranking-badge">
                排名 <span class="rank-number">{{ customerCountRanking }}</span>
              </div>
            </div>
            <div class="summary-item">
              <div class="summary-value">
                <span :class="customerGrowth >= 0 ? 'positive' : 'negative'">
                  {{ customerGrowth >= 0 ? '+' : '' }}{{ customerGrowth }}
                </span>
              </div>
              <div class="summary-label">较年初</div>
              <!-- 添加排名显示 -->
              <div v-if="showRankings" class="ranking-badge">
                排名 <span class="rank-number">{{ customerGrowthRanking }}</span>
              </div>
            </div>
          </div>
          
          <div class="chart-wrapper" ref="customerChart"></div>
        </div>
        
        <div class="chart-section">
          <h3 class="chart-title">资产发展</h3>
          
          <!-- 添加资产数据摘要 -->
          <div class="data-summary">
            <div class="summary-item">
              <div class="summary-value">{{ currentAssetVolume }}亿</div>
              <div class="summary-label">资产规模</div>
              <!-- 添加排名显示 -->
              <div v-if="showRankings" class="ranking-badge">
                排名 <span class="rank-number">{{ assetVolumeRanking }}</span>
              </div>
            </div>
            <div class="summary-item">
              <div class="summary-value">
                <span :class="assetGrowth >= 0 ? 'positive' : 'negative'">
                  {{ assetGrowth >= 0 ? '+' : '' }}{{ assetGrowth }}亿
                </span>
              </div>
              <div class="summary-label">较年初</div>
              <!-- 添加排名显示 -->
              <div v-if="showRankings" class="ranking-badge">
                排名 <span class="rank-number">{{ assetGrowthRanking }}</span>
              </div>
            </div>
          </div>
          
          <div class="chart-wrapper" ref="assetChart"></div>
        </div>
      </div>
      
      <!-- 第二行：机构发展（占据整行） -->
      <div class="charts-row bottom-row">
        <div class="chart-section full-width">
          <!-- 修改：标题和选择器在同一行 -->
          <div class="chart-header">
            <h3 class="chart-title">机构发展</h3>
            <div class="radio-group branch-type-selector">
              <label class="radio-label radio-label-sm">
                <input 
                  type="radio" 
                  value="customers" 
                  v-model="branchDataType"
                  class="radio-input"
                >
                <span class="radio-text">客户较年初</span>
              </label>
              <label class="radio-label radio-label-sm">
                <input 
                  type="radio" 
                  value="assets" 
                  v-model="branchDataType"
                  class="radio-input"
                >
                <span class="radio-text">资产较年初</span>
              </label>
            </div>
          </div>
          
          <!-- 移除了机构新增情况数据摘要 -->
          
          <div class="chart-wrapper branch-chart" ref="branchChart"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';
export default {
  name: 'PrivateBankingMetrics',
  props: {
    title: {
      type: String,
      default: ''
    },
    data: {
      type: Object,
      required: true
    },
    branchData: {
      type: Object,
      required: true
    },
    useCheckboxes: {
      type: Boolean,
      default: false
    },
    entityType: {
      type: String,
      default: '分行'
    },
    activeThreshold: {
      type: String,
      default: '600w'
    },
    useYearEndOnly: {
      type: Boolean,
      default: true
    },
    useGrowthAmount: {
      type: Boolean,
      default: true
    },
    // 添加用户角色和分行/网点信息的props
    userRole: {
      type: String,
      default: 'headquarters' // 'headquarters', 'branch', 'outlet'
    },
    currentBranchName: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      branchDataType: 'customers',
      customerChart: null,
      assetChart: null,
      branchChart: null,
      yearColors: [
        '#91cc75', // 2022年 - 绿色
        '#5470c6', // 2023年 - 蓝色
        '#ee6666', // 2024年 - 红色
        '#fac858'  // 2025年 - 黄色
      ]
    };
  },
  computed: {
    // 是否显示排名信息
    showRankings() {
      return this.userRole === 'branch' || this.userRole === 'outlet';
    },
    
    selectedThreshold() {
      return this.activeThreshold;
    },
    
    // 计算当前客户数量（最后一个月的数据）
    currentCustomerCount() {
      if (!this.data || !this.data.customerData || !this.data.customerData[this.selectedThreshold]) {
        return 0;
      }
      const absoluteData = this.data.customerData[this.selectedThreshold].absolute;
      return absoluteData[absoluteData.length - 1];
    },
    
    // 计算客户数量较年初的增长
    customerGrowth() {
      if (!this.data || !this.data.customerData || !this.data.customerData[this.selectedThreshold]) {
        return 0;
      }
      
      if (this.useGrowthAmount && this.data.customerData[this.selectedThreshold].growthAmount) {
        // 使用预计算的增长量
        const growthAmount = this.data.customerData[this.selectedThreshold].growthAmount;
        return growthAmount[growthAmount.length - 1];
      } else {
        const absoluteData = this.data.customerData[this.selectedThreshold].absolute;
        // 年初数据是第2个数据点（索引1），因为第1个是2022年末
        const yearStartCount = absoluteData[2]; // 2024年末
        return absoluteData[absoluteData.length - 1] - yearStartCount; // 2025年6月 - 2024年末
      }
    },
    
    // 计算当前资产规模（最后一个月的数据）
    currentAssetVolume() {
      if (!this.data || !this.data.assetData || !this.data.assetData[this.selectedThreshold]) {
        return 0;
      }
      const absoluteData = this.data.assetData[this.selectedThreshold].absolute;
      return absoluteData[absoluteData.length - 1];
    },
    
    // 计算资产规模较年初的增长
    assetGrowth() {
      if (!this.data || !this.data.assetData || !this.data.assetData[this.selectedThreshold]) {
        return 0;
      }
      
      if (this.useGrowthAmount && this.data.assetData[this.selectedThreshold].growthAmount) {
        // 使用预计算的增长量
        const growthAmount = this.data.assetData[this.selectedThreshold].growthAmount;
        return growthAmount[growthAmount.length - 1];
      } else {
        const absoluteData = this.data.assetData[this.selectedThreshold].absolute;
        // 年初数据是第2个数据点（索引1），因为第1个是2022年末
        const yearStartVolume = absoluteData[2]; // 2024年末
        return absoluteData[absoluteData.length - 1] - yearStartVolume; // 2025年6月 - 2024年末
      }
    },
    
    // 计算全行较年初增长客户总数
    totalBranchGrowthCustomers() {
      if (!this.branchData || !this.branchData[this.selectedThreshold] || !this.branchData[this.selectedThreshold].growthAmount) {
        return 0;
      }
      
      const growthData = this.branchData[this.selectedThreshold].growthAmount;
      let total = 0;
      
      Object.values(growthData).forEach(item => {
        total += item.customer;
      });
      
      return total;
    },
    
    // 计算全行较年初增长资产总额
    totalBranchGrowthAssets() {
      if (!this.branchData || !this.branchData[this.selectedThreshold] || !this.branchData[this.selectedThreshold].growthAmount) {
        return 0;
      }
      
      const growthData = this.branchData[this.selectedThreshold].growthAmount;
      let total = 0;
      
      Object.values(growthData).forEach(item => {
        total += item.asset;
      });
      
      return total;
    },
    
    // 获取较年初增长最多的支行信息
    topBranchInfo() {
      if (!this.branchData || !this.branchData[this.selectedThreshold] || !this.branchData[this.selectedThreshold].growthAmount) {
        return { name: '', value: 0 };
      }
      
      const growthData = this.branchData[this.selectedThreshold].growthAmount;
      if (!growthData) return { name: '', value: 0 };
      
      const entries = Object.entries(growthData);
      if (entries.length === 0) return { name: '', value: 0 };
      
      if (this.branchDataType === 'customers') {
        const sorted = [...entries].sort((a, b) => b[1].customer - a[1].customer);
        return { name: sorted[0][0], value: sorted[0][1].customer };
      } else {
        const sorted = [...entries].sort((a, b) => b[1].asset - a[1].asset);
        return { name: sorted[0][0], value: sorted[0][1].asset };
      }
    },
    
    // 客户数量排名
    customerCountRanking() {
      if (!this.branchData || !this.branchData[this.selectedThreshold] || !this.branchData[this.selectedThreshold].absoluteData) {
        return "-";
      }
      
      const absoluteData = this.branchData[this.selectedThreshold].absoluteData || {};
      if (!absoluteData || Object.keys(absoluteData).length === 0) return "-";
      
      // 创建按客户数量排序的数组
      const sortedBranches = Object.entries(absoluteData)
        .map(([name, data]) => ({
          name,
          value: data.customerCount || 0
        }))
        .sort((a, b) => b.value - a.value);
      
      // 查找当前分行/网点的排名
      const rank = sortedBranches.findIndex(item => item.name === this.currentBranchName) + 1;
      return rank > 0 ? rank : "-";
    },
    
    // 客户增长排名
    customerGrowthRanking() {
      if (!this.branchData || !this.branchData[this.selectedThreshold] || !this.branchData[this.selectedThreshold].growthAmount) {
        return "-";
      }
      
      const growthData = this.branchData[this.selectedThreshold].growthAmount;
      if (!growthData) return "-";
      
      // 创建按客户增长排序的数组
      const sortedBranches = Object.entries(growthData)
        .map(([name, data]) => ({
          name,
          value: data.customer || 0
        }))
        .sort((a, b) => b.value - a.value);
      
      // 查找当前分行/网点的排名
      const rank = sortedBranches.findIndex(item => item.name === this.currentBranchName) + 1;
      return rank > 0 ? rank : "-";
    },
    
    // 资产规模排名
    assetVolumeRanking() {
      if (!this.branchData || !this.branchData[this.selectedThreshold] || !this.branchData[this.selectedThreshold].absoluteData) {
        return "-";
      }
      
      const absoluteData = this.branchData[this.selectedThreshold].absoluteData || {};
      if (!absoluteData || Object.keys(absoluteData).length === 0) return "-";
      
      // 创建按资产规模排序的数组
      const sortedBranches = Object.entries(absoluteData)
        .map(([name, data]) => ({
          name,
          value: data.assetVolume || 0
        }))
        .sort((a, b) => b.value - a.value);
      
      // 查找当前分行/网点的排名
      const rank = sortedBranches.findIndex(item => item.name === this.currentBranchName) + 1;
      return rank > 0 ? rank : "-";
    },
    
    // 资产增长排名
    assetGrowthRanking() {
      if (!this.branchData || !this.branchData[this.selectedThreshold] || !this.branchData[this.selectedThreshold].growthAmount) {
        return "-";
      }
      
      const growthData = this.branchData[this.selectedThreshold].growthAmount;
      if (!growthData) return "-";
      
      // 创建按资产增长排序的数组
      const sortedBranches = Object.entries(growthData)
        .map(([name, data]) => ({
          name,
          value: data.asset || 0
        }))
        .sort((a, b) => b.value - a.value);
      
      // 查找当前分行/网点的排名
      const rank = sortedBranches.findIndex(item => item.name === this.currentBranchName) + 1;
      return rank > 0 ? rank : "-";
    },
    
    // 当前指标(客户或资产)的分行排名
    currentBranchRanking() {
      if (!this.branchData || !this.branchData[this.selectedThreshold] || !this.branchData[this.selectedThreshold].growthAmount) {
        return "-";
      }
      
      const growthData = this.branchData[this.selectedThreshold].growthAmount;
      if (!growthData) return "-";
      
      const key = this.branchDataType === 'customers' ? 'customer' : 'asset';
      
      // 创建按所选指标排序的数组
      const sortedBranches = Object.entries(growthData)
        .map(([name, data]) => ({
          name,
          value: data[key] || 0
        }))
        .sort((a, b) => b.value - a.value);
      
      // 查找当前分行/网点的排名
      const rank = sortedBranches.findIndex(item => item.name === this.currentBranchName) + 1;
      return rank > 0 ? rank : "-";
    }
  },
  mounted() {
    this.initCharts();
    window.addEventListener('resize', this.handleResize);
  },
  methods: {
    initCharts() {
      this.customerChart = echarts.init(this.$refs.customerChart);
      this.assetChart = echarts.init(this.$refs.assetChart);
      this.branchChart = echarts.init(this.$refs.branchChart);
      
      // 使用数据中定义的年份颜色（如果有的话）
      if (this.data && this.data.yearColors) {
        this.yearColors = this.data.yearColors;
      }
      
      this.updateCharts();
    },
    
    updateCharts() {
      this.updateCustomerChart();
      this.updateAssetChart();
      this.updateBranchChart();
      
      // 添加延迟调整大小的代码
      setTimeout(() => {
        if (this.customerChart) this.customerChart.resize();
        if (this.assetChart) this.assetChart.resize();
        if (this.branchChart) this.branchChart.resize();
      }, 100);
    },
    
    updateCustomerChart() {
      if (!this.customerChart) return;
      
      const customerData = this.data.customerData[this.selectedThreshold];
      
      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
            crossStyle: {
              color: '#999'
            }
          },
          textStyle: {
            fontSize: 14 // 进一步增大提示框字体
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        legend: {
          data: ['客户数量', '较年初增长'],
          textStyle: {
            fontSize: 14 // 进一步增大图例字体
          },
          itemWidth: 16, // 进一步增大图例标记宽度
          itemHeight: 12 // 进一步增大图例标记高度
        },
        xAxis: [
          {
            type: 'category',
            data: this.data.months,
            axisPointer: {
              type: 'shadow'
            },
            axisLabel: {
              interval: 0, // 强制显示所有标签
              fontSize: 12, // 进一步增大坐标轴字体
              formatter: function(value) {
                return value; // 确保显示完整的年末标签
              }
            }
          }
        ],
        yAxis: [
          {
            type: 'value',
            name: '客户数量',
            min: 0,
            axisLabel: {
              formatter: '{value} 人',
              fontSize: 12 // 进一步增大坐标轴字体
            },
            nameTextStyle: {
              fontSize: 12 // 进一步增大名称字体
            }
          },
          {
            type: 'value',
            name: this.useGrowthAmount ? '增长量' : '增长率',
            min: this.useGrowthAmount ? null : 0,
            axisLabel: {
              formatter: this.useGrowthAmount ? '{value} 人' : '{value} %',
              fontSize: 12 // 进一步增大坐标轴字体
            },
            nameTextStyle: {
              fontSize: 12 // 进一步增大名称字体
            }
          }
        ],
        series: [
          {
            name: '较年初增长',
            type: 'bar',
            yAxisIndex: 1,
            barWidth: '25%',
            data: customerData.growthAmount.map((value, index) => ({
              value: value,
              itemStyle: {
                color: this.yearColors[index],
                opacity: 0.8 // 增加半透明效果
              }
            })),
            itemStyle: {
              borderRadius: [2, 2, 0, 0]
            },
            z: 1 // 确保在线图下方
          },
          {
            name: '客户数量',
            type: 'line',
            data: customerData.absolute,
            smooth: true,
            symbol: 'emptyCircle', // 使用空心圆，更醒目
            symbolSize: 6,
            itemStyle: {
              color: '#FF9500', // 更改为醒目的橙色
              borderWidth: 1.5
            },
            lineStyle: {
              width: 2,
              color: '#FF9500', // 橙色线条
              shadowColor: 'rgba(0, 0, 0, 0.2)', // 添加阴影
              shadowBlur: 4
            },
            emphasis: {
              itemStyle: {
                borderWidth: 2,
                borderColor: '#FF9500',
                color: '#fff' // 高亮时内部变白色
              }
            },
            z: 10 // 确保绝对在最上层
          }
        ]
      };
      
      this.customerChart.setOption(option);
      // 添加延迟调整大小
      setTimeout(() => {
        if (this.customerChart) this.customerChart.resize();
      }, 100);
    },
    
    updateAssetChart() {
      if (!this.assetChart) return;
      
      const assetData = this.data.assetData[this.selectedThreshold];
      
      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
            crossStyle: {
              color: '#999'
            }
          },
          textStyle: {
            fontSize: 14 // 进一步增大提示框字体
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        legend: {
          data: ['资产规模', '较年初增长'],
          textStyle: {
            fontSize: 14 // 进一步增大图例字体
          },
          itemWidth: 16, // 进一步增大图例标记宽度
          itemHeight: 12 // 进一步增大图例标记高度
        },
        xAxis: [
          {
            type: 'category',
            data: this.data.months,
            axisPointer: {
              type: 'shadow'
            },
            axisLabel: {
              interval: 0, // 强制显示所有标签
              fontSize: 12, // 进一步增大坐标轴字体
              formatter: function(value) {
                return value; // 确保显示完整的年末标签
              }
            }
          }
        ],
        yAxis: [
          {
            type: 'value',
            name: '资产规模',
            min: 0,
            axisLabel: {
              formatter: '{value} 亿',
              fontSize: 12 // 进一步增大坐标轴字体
            },
            nameTextStyle: {
              fontSize: 12 // 进一步增大名称字体
            }
          },
          {
            type: 'value',
            name: this.useGrowthAmount ? '增长量' : '增长率',
            min: this.useGrowthAmount ? null : 0,
            axisLabel: {
              formatter: this.useGrowthAmount ? '{value} 亿' : '{value} %',
              fontSize: 12 // 进一步增大坐标轴字体
            },
            nameTextStyle: {
              fontSize: 12 // 进一步增大名称字体
            }
          }
        ],
        series: [
          {
            name: '较年初增长',
            type: 'bar',
            yAxisIndex: 1,
            barWidth: '30%',
            data: assetData.growthAmount.map((value, index) => ({
              value: value,
              itemStyle: {
                color: this.yearColors[index] // 使用年份对应的颜色
              }
            })),
            itemStyle: {
              borderRadius: [2, 2, 0, 0]
            },
            z: 1 // 设置较低的z-index，确保柱状图在折线图下方
          },
          {
            name: '资产规模',
            type: 'line',
            data: assetData.absolute,
            smooth: true,
            symbol: 'circle',
            symbolSize: 5,
            itemStyle: {
              color: '#EE6666'
            },
            lineStyle: {
              width: 2
            },
            z: 2 // 设置较高的z-index，确保折线图在柱状图上方
          }
        ]
      };
      
      this.assetChart.setOption(option);
      // 添加延迟调整大小
      setTimeout(() => {
        if (this.assetChart) this.assetChart.resize();
      }, 100);
    },
    
    updateBranchChart() {
      if (!this.branchChart) return;
      
      // 使用较年初增长数据
      if (!this.branchData || !this.branchData[this.selectedThreshold] || !this.branchData[this.selectedThreshold].growthAmount) {
        return;
      }
      
      const growthData = this.branchData[this.selectedThreshold].growthAmount;
      const branches = Object.keys(growthData);
      
      // 根据所选数据类型获取数据
      let data = [];
      
      if (this.branchDataType === 'customers') {
        // 客户数据
        data = branches.map(branch => ({
          name: branch,
          value: growthData[branch].customer
        }));
      } else {
        // 资产数据
        data = branches.map(branch => ({
          name: branch,
          value: growthData[branch].asset
        }));
      }
      
      // 排序数据 - 从大到小，但保留所有数据
      data.sort((a, b) => b.value - a.value);
      
      // 高亮显示当前分行/网点
      const highlightCurrentBranch = this.showRankings && this.currentBranchName;
      
      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          textStyle: {
            fontSize: 14 // 进一步增大提示框字体
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '10%', // 增加底部空间以容纳X轴标签
          top: '4%', // 减小顶部边距
          containLabel: true
        },
        legend: {
          data: [this.branchDataType === 'customers' ? '客户较年初增长' : '资产较年初增长'],
          bottom: 0,
          textStyle: {
            fontSize: 14 // 进一步增大图例字体
          },
          itemWidth: 16, // 进一步增大图例标记宽度
          itemHeight: 12 // 进一步增大图例标记高度
        },
        xAxis: {
          type: 'category',
          data: data.map(item => item.name),
          axisLabel: {
            interval: 0,
            rotate: 45, // 旋转标签以避免重叠
            fontSize: 12, // 进一步增大字体
            formatter: (value) => {
              // 如果名称太长则截断
              if (value.length > 3) {
                return value.substring(0, 3) + '..';
              }
              return value;
            }
          }
        },
        yAxis: {
          type: 'value',
          name: this.branchDataType === 'customers' ? '客户数量' : '资产(亿)',
          axisLabel: {
            formatter: (value) => {
              return `${value}${this.branchDataType === 'customers' ? '' : '亿'}`;
            },
            fontSize: 12 // 进一步增大坐标轴字体
          },
          nameTextStyle: {
            fontSize: 12 // 进一步增大名称字体
          }
        },
        series: [
          {
            name: this.branchDataType === 'customers' ? '客户较年初增长' : '资产较年初增长',
            type: 'bar',
            barWidth: '45%',
            data: data.map(item => ({
              value: item.value,
              // 高亮显示当前分行/网点
              itemStyle: {
                color: highlightCurrentBranch && item.name === this.currentBranchName 
                  ? '#FF9500' // 高亮颜色
                  : this.branchDataType === 'customers' ? '#5470C6' : '#EE6666'
              }
            })),
            itemStyle: {
              borderRadius: [2, 2, 0, 0]
            },
            label: {
              show: true,
              position: 'top',
              formatter: '{c}',
              fontSize: 12, // 进一步增大字体
              color: '#666'
            }
          }
        ]
      };
      
      this.branchChart.setOption(option);
      
      // 添加延迟调整大小
      setTimeout(() => {
        if (this.branchChart) this.branchChart.resize();
      }, 100);
    },
    
    handleResize() {
      if (this.customerChart) this.customerChart.resize();
      if (this.assetChart) this.assetChart.resize();
      if (this.branchChart) this.branchChart.resize();
    }
  },
  watch: {
    activeThreshold() {
      this.updateCharts();
    },
    branchDataType() {
      this.updateBranchChart();
    },
    data: {
      handler() {
        this.updateCharts();
      },
      deep: true
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize);
    if (this.customerChart) {
      this.customerChart.dispose();
      this.customerChart = null;
    }
    if (this.assetChart) {
      this.assetChart.dispose();
      this.assetChart = null;
    }
    if (this.branchChart) {
      this.branchChart.dispose();
      this.branchChart = null;
    }
  }
};
</script>

<style scoped>
.metrics-container {
  padding: 0 8px; /* 增加内边距 */
}

.section-title {
  font-size: 18px; /* 进一步增大标题字体 */
  margin-bottom: 14px; /* 增加下边距 */
  color: #333;
  font-weight: 600;
}

/* 新的布局容器 */
.charts-layout {
  display: flex;
  flex-direction: column;
  gap: 14px; /* 增加间距 */
}

/* 顶部行 - 包含客户数量和资产规模图表 */
.charts-row.top-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14px; /* 增加间距 */
  justify-content: space-between;
}

/* 底部行 - 包含机构发展图表 */
.charts-row.bottom-row {
  width: 100%;
}

.chart-section {
  flex: 1;
  min-width: 280px; /* 增加最小宽度 */
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 12px; /* 增加内边距 */
  box-shadow: 0 1px 6px 0 rgba(0, 0, 0, 0.05);
  background-color: #fff;
}

/* 全宽的图表容器 */
.chart-section.full-width {
  width: 100%;
}

.chart-title {
  font-size: 16px; /* 进一步增大标题字体 */
  margin: 0 0 12px 0; /* 增加下边距 */
  color: #333;
  font-weight: 500;
}

.chart-wrapper {
  height: 200px; /* 增加图表高度 */
  width: 100%;
}

/* 机构发展图表高度调整 */
.chart-wrapper.branch-chart {
  height: 200px; /* 增加图表高度 */
}

.data-summary {
  display: flex;
  margin-bottom: 10px; /* 增加下边距 */
  justify-content: space-around;
}

.summary-item {
  text-align: center;
  padding: 0 10px; /* 增加内边距 */
  position: relative;
}

.summary-value {
  font-size: 20px; /* 进一步增大字体大小 */
  font-weight: bold;
  color: #333;
}

.summary-label {
  font-size: 14px; /* 进一步增大字体大小 */
  color: #666;
  margin-top: 5px; /* 增加上边距 */
}

.positive {
  color: #67c23a;
}

.negative {
  color: #f56c6c;
}

/* 排名标签样式 */
.ranking-badge {
  margin-top: 5px; /* 增加上边距 */
  background-color: #f2f6fc;
  border-radius: 12px; /* 增大圆角 */
  padding: 3px 8px; /* 增加内边距 */
  font-size: 14px; /* 进一步增大字体大小与其他文字一致 */
  color: #606266;
  display: inline-block;
}

.rank-number {
  font-weight: bold;
  color: #409eff;
  font-size: 14px; /* 确保与其他文字一致 */
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px; /* 增加下边距 */
}

.branch-type-selector {
  display: flex;
  gap: 12px; /* 增加间距 */
}

.radio-label {
  display: flex;
  align-items: center;
  position: relative;
  cursor: pointer;
}

.radio-label-sm {
  font-size: 14px; /* 进一步增大字体大小 */
}

.radio-input {
  position: absolute;
  opacity: 0;
}

.radio-text {
  padding-left: 20px; /* 增加左内边距 */
  position: relative;
}

.radio-text:before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 16px; /* 增大大小 */
  height: 16px; /* 增大大小 */
  border: 1px solid #dcdfe6;
  border-radius: 50%;
}

.radio-input:checked + .radio-text {
  color: #409eff;
}

.radio-input:checked + .radio-text:before {
  border-color: #409eff;
}

.radio-input:checked + .radio-text:after {
  content: '';
  position: absolute;
  left: 5px;
  top: 50%;
  transform: translateY(-50%);
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #409eff;
}

@media (max-width: 1200px) {
  .charts-row.top-row {
    flex-direction: column;
  }
  
  .chart-section {
    width: 100%;
  }
}
</style>