<template>
  <div class="signed-customers-container">
    <h2 class="section-title">{{ customTitle || '全量签约客户' }}</h2>
    
    <div class="summary-card">
      <div class="summary-item">
        <div class="item-value">{{ data.summary.customerCount }}</div>
        <div class="item-label">签约客户数量</div>
        <!-- 添加排名显示 -->
        <div v-if="showRankings" class="ranking-badge">
          排名 <span class="rank-number">{{ customerCountRanking }}</span>
        </div>
      </div>
      <div class="summary-item">
        <div class="item-value">{{ data.summary.totalAssets >= 0 ? '+' : '' }}{{ data.summary.totalAssets }}亿</div>
        <div class="item-label">月日均资产</div>
        <!-- 添加排名显示 -->
        <div v-if="showRankings" class="ranking-badge">
          排名 <span class="rank-number">{{ assetVolumeRanking }}</span>
        </div>
      </div>
      <div class="summary-item">
        <div class="item-value">+{{ data.summary.customerGrowth || data.summary.growthAssets }}{{ isAssetMetric ? '亿' : '' }}</div>
        <div class="item-label">较年初增长</div>
        <!-- 添加排名显示 -->
        <div v-if="showRankings" class="ranking-badge">
          排名 <span class="rank-number">{{ growthRanking }}</span>
        </div>
      </div>
    </div>
    
    <!-- 第一行图表：客户资产分布和覆盖率 -->
    <div class="charts-row">
      <div class="chart-box">
        <h3 class="chart-title">资产分布</h3>
        <div class="chart-wrapper" ref="assetDistributionChart"></div>
      </div>
      
      <div class="chart-box">
        <h3 class="chart-title">月日均600万客户签约覆盖率</h3>
        <div class="chart-wrapper" ref="coverageRateChart"></div>
      </div>
    </div>
    
    <!-- 较年初增长数据摘要 -->
    <div class="new-signed-section">
      <!-- 修改：标题和选择器居中显示 -->
      <div class="section-title-container center">
        <div class="title-wrapper">
          <h3 class="section-title">新签约客户</h3>
          <div class="period-selector">
            <label class="radio-label radio-label-sm">
              <input 
                type="radio" 
                value="year" 
                v-model="selectedPeriod"
                class="radio-input"
              >
              <span class="radio-text">本年</span>
            </label>
            <label class="radio-label radio-label-sm">
              <input 
                type="radio" 
                value="month" 
                v-model="selectedPeriod"
                class="radio-input"
              >
              <span class="radio-text">本月</span>
            </label>
          </div>
        </div>
      </div>
      
      <div class="summary-card">
        <div class="summary-item">
          <div class="item-value">{{ growthSummary.customerCount }}</div>
          <div class="item-label">{{ customLabelChange?.customer || '客户较年初' }}</div>
          <!-- 添加排名显示 -->
          <div v-if="showRankings" class="ranking-badge">
            排名 <span class="rank-number">{{ customerGrowthRanking }}</span>
          </div>
        </div>
        
        <!-- 新增月日均资产及排名 -->
        <div class="summary-item">
          <div class="item-value">{{ 103 >= 0 ? '+' : '' }}103亿</div>
          <div class="item-label">月日均资产</div>
          <!-- 添加排名显示 -->
          <div v-if="showRankings" class="ranking-badge">
            排名 <span class="rank-number">4</span>
          </div>
        </div>
        
        <div class="summary-item">
          <div class="item-value">{{ growthSummary.totalAssets }}亿</div>
          <div class="item-label">{{ customLabelChange?.asset || '资产较年初' }}</div>
          <!-- 添加排名显示 -->
          <div v-if="showRankings" class="ranking-badge">
            排名 <span class="rank-number">{{ assetGrowthRanking }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 第二行图表：较年初增长客户资产分布和机构分布 -->
    <div class="charts-row">
      <div class="chart-box">
        <h3 class="chart-title">资产分布</h3>
        <div class="chart-wrapper" ref="newSignedDistributionChart"></div>
      </div>
      
      <div class="chart-box">
        <h3 class="chart-title">机构发展</h3>
        <div class="chart-wrapper" ref="newSignedBranchChart"></div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';

export default {
  name: 'PrivateBankingSignedCustomers',
  props: {
    data: {
      type: Object,
      required: true
    },
    branchData: {
      type: Object,
      default: () => ({})
    },
    useFullPie: {
      type: Boolean,
      default: false
    },
    entityType: {
      type: String,
      default: '机构'
    },
    titleChange: {
      type: String,
      default: '全量签约客户'
    },
    labelChange: {
      type: Object,
      default: () => ({
        customer: '客户较年初',
        asset: '资产较年初'
      })
    },
    // 添加用户角色属性
    userRole: {
      type: String,
      default: 'headquarters' // 'headquarters', 'branch', 'outlet'
    },
    // 添加当前实体名称属性
    currentBranchName: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      selectedPeriod: 'year',
      assetDistributionChart: null,
      coverageRateChart: null,
      newSignedDistributionChart: null,
      newSignedBranchChart: null,
      // 模拟本月数据（实际应从API获取）- 修改为使用与年数据相同的32个支行
      monthData: {
        summary: {
          customerCount: 42,
          totalAssets: 5.8,
          customerGrowth: 42,
          assetGrowth: 5.8
        },
        assetDistribution: [
          { name: '600万-2000万', value: 32 },
          { name: '2000万-5000万', value: 6 },
          { name: '5000万-1亿', value: 3 },
          { name: '1亿以上', value: 1 }
        ],
        branchDistribution: [
          { name: '一支', value: 4 },
          { name: '二支', value: 5 },
          { name: '东山', value: 3 },
          { name: '德政', value: 2 },
          { name: '同福', value: 1 },
          { name: '琶州数字', value: 3 },
          { name: '云山', value: 1 },
          { name: '荔湾', value: 2 },
          { name: '西华', value: 1 },
          { name: '北京', value: 4 },
          { name: '大德', value: 1 },
          { name: '流花', value: 1 },
          { name: '环城', value: 1 },
          { name: '天河', value: 3 },
          { name: '芳村', value: 1 },
          { name: '开发区', value: 1 },
          { name: '三支', value: 2 },
          { name: '高新', value: 2 },
          { name: '花城', value: 1 },
          { name: '东城', value: 0 },
          { name: '粤秀', value: 3 },
          { name: '五羊', value: 1 },
          { name: '南方', value: 0 },
          { name: '天平架', value: 0 },
          { name: '海印', value: 0 },
          { name: '花都', value: 0 },
          { name: '从化', value: 0 },
          { name: '番禺', value: 0 },
          { name: '南沙', value: 0 },
          { name: '华南', value: 0 },
          { name: '增城', value: 0 },
          { name: '新塘', value: 0 }
        ]
      },
      // 模拟排名数据
      rankingData: {
        customerCount: [
          { name: '东山', value: 3526 },
          { name: '德政', value: 3245 },
          { name: '一支', value: 3180 },
          { name: '二支', value: 3102 },
          { name: '五羊', value: 3089 },
          { name: '琶州数字', value: 2980 },
          { name: '天河', value: 2918 },
          { name: '北京', value: 2875 },
          { name: '粤秀', value: 2810 },
          { name: '云山', value: 2756 },
          { name: '同福', value: 2689 },
          { name: '荔湾', value: 2645 },
          { name: '西华', value: 2601 },
          { name: '天平架', value: 2578 },
          { name: '大德', value: 2521 },
          { name: '流花', value: 2480 },
          { name: '环城', value: 2435 },
          { name: '高新', value: 2390 },
          { name: '花城', value: 2356 },
          { name: '东城', value: 2310 },
          { name: '芳村', value: 2285 },
          { name: '开发区', value: 2240 },
          { name: '三支', value: 2190 },
          { name: '南方', value: 2145 },
          { name: '海印', value: 2089 },
          { name: '花都', value: 2045 },
          { name: '从化', value: 1989 },
          { name: '番禺', value: 1945 },
          { name: '南沙', value: 1897 },
          { name: '华南', value: 1845 },
          { name: '增城', value: 1789 },
          { name: '新塘', value: 1723 }
        ],
        assetVolume: [
          { name: '一支', value: 520 },
          { name: '东山', value: 495 },
          { name: '北京', value: 480 },
          { name: '德政', value: 465 },
          { name: '二支', value: 450 },
          { name: '琶州数字', value: 435 },
          { name: '五羊', value: 420 },
          { name: '粤秀', value: 405 },
          { name: '云山', value: 390 },
          { name: '天河', value: 375 },
          { name: '同福', value: 360 },
          { name: '荔湾', value: 345 },
          { name: '天平架', value: 330 },
          { name: '西华', value: 315 },
          { name: '大德', value: 300 },
          { name: '流花', value: 285 },
          { name: '环城', value: 270 },
          { name: '高新', value: 255 },
          { name: '花城', value: 240 },
          { name: '东城', value: 225 },
          { name: '芳村', value: 210 },
          { name: '开发区', value: 195 },
          { name: '三支', value: 180 },
          { name: '南方', value: 165 },
          { name: '海印', value: 150 },
          { name: '花都', value: 135 },
          { name: '从化', value: 120 },
          { name: '番禺', value: 105 },
          { name: '南沙', value: 90 },
          { name: '华南', value: 75 },
          { name: '增城', value: 60 },
          { name: '新塘', value: 45 }
        ],
        growth: [
          { name: '东山', value: 320 },
          { name: '德政', value: 305 },
          { name: '琶州数字', value: 290 },
          { name: '一支', value: 275 },
          { name: '二支', value: 260 },
          { name: '北京', value: 245 },
          { name: '五羊', value: 230 },
          { name: '粤秀', value: 215 },
          { name: '天河', value: 200 },
          { name: '云山', value: 185 },
          { name: '同福', value: 170 },
          { name: '荔湾', value: 155 },
          { name: '西华', value: 140 },
          { name: '天平架', value: 125 },
          { name: '大德', value: 110 },
          { name: '流花', value: 95 },
          { name: '环城', value: 80 },
          { name: '高新', value: 65 },
          { name: '花城', value: 50 },
          { name: '东城', value: 45 },
          { name: '芳村', value: 40 },
          { name: '开发区', value: 35 },
          { name: '三支', value: 30 },
          { name: '南方', value: 25 },
          { name: '海印', value: 20 },
          { name: '花都', value: 15 },
          { name: '从化', value: 12 },
          { name: '番禺', value: 10 },
          { name: '南沙', value: 8 },
          { name: '华南', value: 6 },
          { name: '增城', value: 4 },
          { name: '新塘', value: 2 }
        ],
        customerGrowth: [
          { name: '琶州数字', value: 89 },
          { name: '东山', value: 85 },
          { name: '德政', value: 80 },
          { name: '一支', value: 75 },
          { name: '二支', value: 70 },
          { name: '北京', value: 65 },
          { name: '粤秀', value: 60 },
          { name: '五羊', value: 55 },
          { name: '天河', value: 50 },
          { name: '云山', value: 45 },
          { name: '同福', value: 40 },
          { name: '荔湾', value: 35 },
          { name: '西华', value: 30 },
          { name: '天平架', value: 25 },
          { name: '大德', value: 22 },
          { name: '流花', value: 20 },
          { name: '环城', value: 18 },
          { name: '高新', value: 16 },
          { name: '花城', value: 14 },
          { name: '东城', value: 12 },
          { name: '芳村', value: 10 },
          { name: '开发区', value: 9 },
          { name: '三支', value: 8 },
          { name: '南方', value: 7 },
          { name: '海印', value: 6 },
          { name: '花都', value: 5 },
          { name: '从化', value: 4 },
          { name: '番禺', value: 3 },
          { name: '南沙', value: 2 },
          { name: '华南', value: 1 },
          { name: '增城', value: 1 },
          { name: '新塘', value: 1 }
        ],
        assetGrowth: [
          { name: '东山', value: 70 },
          { name: '一支', value: 65 },
          { name: '德政', value: 60 },
          { name: '北京', value: 55 },
          { name: '琶州数字', value: 50 },
          { name: '二支', value: 45 },
          { name: '粤秀', value: 40 },
          { name: '五羊', value: 35 },
          { name: '天河', value: 30 },
          { name: '云山', value: 25 },
          { name: '同福', value: 22 },
          { name: '荔湾', value: 20 },
          { name: '西华', value: 18 },
          { name: '天平架', value: 16 },
          { name: '大德', value: 14 },
          { name: '流花', value: 12 },
          { name: '环城', value: 10 },
          { name: '高新', value: 9 },
          { name: '花城', value: 8 },
          { name: '东城', value: 7 },
          { name: '芳村', value: 6 },
          { name: '开发区', value: 5 },
          { name: '三支', value: 4 },
          { name: '南方', value: 3 },
          { name: '海印', value: 2.5 },
          { name: '花都', value: 2 },
          { name: '从化', value: 1.5 },
          { name: '番禺', value: 1.2 },
          { name: '南沙', value: 1 },
          { name: '华南', value: 0.8 },
          { name: '增城', value: 0.5 },
          { name: '新塘', value: 0.3 }
        ],
        growthRatio: [
          { name: '琶州数字', value: 12.2 },
          { name: '一支', value: 11.8 },
          { name: '东山', value: 11.5 },
          { name: '德政', value: 11.2 },
          { name: '北京', value: 10.8 },
          { name: '二支', value: 10.5 },
          { name: '粤秀', value: 10.2 },
          { name: '五羊', value: 9.8 },
          { name: '天河', value: 9.5 },
          { name: '云山', value: 9.1 },
          { name: '同福', value: 8.8 },
          { name: '荔湾', value: 8.5 },
          { name: '西华', value: 8.1 },
          { name: '天平架', value: 7.8 },
          { name: '大德', value: 7.5 },
          { name: '流花', value: 7.2 },
          { name: '环城', value: 6.9 },
          { name: '高新', value: 6.6 },
          { name: '花城', value: 6.3 },
          { name: '东城', value: 6.0 },
          { name: '芳村', value: 5.7 },
          { name: '开发区', value: 5.4 },
          { name: '三支', value: 5.1 },
          { name: '南方', value: 4.8 },
          { name: '海印', value: 4.5 },
          { name: '花都', value: 4.2 },
          { name: '从化', value: 3.9 },
          { name: '番禺', value: 3.6 },
          { name: '南沙', value: 3.3 },
          { name: '华南', value: 3.0 },
          { name: '增城', value: 2.7 },
          { name: '新塘', value: 2.4 }
        ]
      }
    };
  },
  computed: {
    // 是否显示排名
    showRankings() {
      return this.userRole === 'branch' || this.userRole === 'outlet';
    },
    
    customTitle() {
      return this.titleChange;
    },
    
    customLabelChange() {
      return this.labelChange;
    },
    
    isAssetMetric() {
      return this.data.summary.hasOwnProperty('assetGrowth');
    },
    
    growthSummary() {
      const data = this.selectedPeriod === 'year' 
        ? this.data.growth ? this.data.growth.summary : this.data.newSigned.summary
        : this.monthData.summary;
        
      return {
        customerCount: data.customerCount,
        totalAssets: data.totalAssets || data.growthAssets
      };
    },
    
    growthAssetDistribution() {
      return this.selectedPeriod === 'year' 
        ? this.data.growth ? this.data.growth.assetDistribution : this.data.newSigned.assetDistribution 
        : this.monthData.assetDistribution;
    },
    
    growthBranchDistribution() {
      return this.selectedPeriod === 'year' 
        ? this.data.growth ? this.data.growth.branchDistribution : this.data.newSigned.branchDistribution 
        : this.monthData.branchDistribution;
    },
    
    // 客户数量排名
    customerCountRanking() {
      if (!this.rankingData.customerCount || !this.currentBranchName) {
        return "-";
      }
      
      const rank = this.rankingData.customerCount.findIndex(item => item.name === this.currentBranchName) + 1;
      return rank > 0 ? rank : "-";
    },
    
    // 资产规模排名
    assetVolumeRanking() {
      if (!this.rankingData.assetVolume || !this.currentBranchName) {
        return "-";
      }
      
      const rank = this.rankingData.assetVolume.findIndex(item => item.name === this.currentBranchName) + 1;
      return rank > 0 ? rank : "-";
    },
    
    // 较年初增长排名
    growthRanking() {
      if (!this.rankingData.growth || !this.currentBranchName) {
        return "-";
      }
      
      const rank = this.rankingData.growth.findIndex(item => item.name === this.currentBranchName) + 1;
      return rank > 0 ? rank : "-";
    },
    
    // 客户较年初排名
    customerGrowthRanking() {
      if (!this.rankingData.customerGrowth || !this.currentBranchName) {
        return "-";
      }
      
      const rank = this.rankingData.customerGrowth.findIndex(item => item.name === this.currentBranchName) + 1;
      return rank > 0 ? rank : "-";
    },
    
    // 资产较年初排名
    assetGrowthRanking() {
      if (!this.rankingData.assetGrowth || !this.currentBranchName) {
        return "-";
      }
      
      const rank = this.rankingData.assetGrowth.findIndex(item => item.name === this.currentBranchName) + 1;
      return rank > 0 ? rank : "-";
    },
    
    // 增长占比排名
    growthRatioRanking() {
      if (!this.rankingData.growthRatio || !this.currentBranchName) {
        return "-";
      }
      
      const rank = this.rankingData.growthRatio.findIndex(item => item.name === this.currentBranchName) + 1;
      return rank > 0 ? rank : "-";
    }
  },
  mounted() {
    this.initCharts();
    // 添加窗口大小变化的监听
    window.addEventListener('resize', this.handleResize);
  },
  methods: {
    initCharts() {
      this.assetDistributionChart = echarts.init(this.$refs.assetDistributionChart);
      this.coverageRateChart = echarts.init(this.$refs.coverageRateChart);
      this.newSignedDistributionChart = echarts.init(this.$refs.newSignedDistributionChart);
      this.newSignedBranchChart = echarts.init(this.$refs.newSignedBranchChart);
      
      this.updateCharts();
    },
    
    updateCharts() {
      this.updateAssetDistributionChart();
      this.updateCoverageRateChart();
      this.updateNewSignedDistributionChart();
      this.updateNewSignedBranchChart();
      // 添加延迟调整大小的代码
      setTimeout(() => {
        if (this.assetDistributionChart) this.assetDistributionChart.resize();
        if (this.coverageRateChart) this.coverageRateChart.resize();
        if (this.newSignedDistributionChart) this.newSignedDistributionChart.resize();
        if (this.newSignedBranchChart) this.newSignedBranchChart.resize();
      }, 100);
    },
    
    updateAssetDistributionChart() {
      if (!this.assetDistributionChart) return;
      
      // 获取原始数据
      const originalData = this.data.assetDistribution;
      
      // 定义饼图数据和标签样式
      const pieData = originalData.map((item, index) => {
        // 预定义每个扇区的颜色
        const colors = ['#5470c6', '#91cc75', '#fac858', '#ee6666'];
        
        // 标签通用样式 - 默认显示，不依赖鼠标悬停
        const labelStyle = {
          show: true, // 始终显示标签
          formatter: '{b}\n{c}人',
          fontSize: 12,
          lineHeight: 16,
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderRadius: 4,
          padding: [4, 8],
          shadowBlur: 5,
          shadowColor: 'rgba(0,0,0,0.2)',
          color: '#333',
          fontWeight: 'bold',
          align: 'center',
          verticalAlign: 'middle',
          rich: {
            b: {
              fontSize: 12,
              lineHeight: 20,
              fontWeight: 'bold'
            }
          }
        };
        
        return {
          name: item.name,
          value: item.value,
          itemStyle: {
            color: colors[index % colors.length]
          },
          label: labelStyle
        };
      });
      
      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c}人 ({d}%)'
        },
        legend: {
          orient: 'horizontal',
          bottom: 0,
          left: 'center',
          itemWidth: 15,
          itemHeight: 10,
          textStyle: {
            fontSize: 12
          },
          data: originalData.map(item => item.name)
        },
        series: [
          {
            name: '资产分布',
            type: 'pie',
            radius: '40%', // 增大饼图尺寸，从30%增加到40%
            center: ['50%', '38%'], // 略微上移饼图中心位置
            avoidLabelOverlap: false, // 关闭自动避免标签重叠
            stillShowZeroSum: true, // 显示数值为0的项
            cursor: 'default',
            // 强制始终显示标签
            label: {
              show: true, // 全局始终显示标签
              position: 'outside',
              formatter: '{b}\n{c}人',
              fontSize: 12,
              backgroundColor: 'rgba(255,255,255,0.95)',
              borderRadius: 4,
              padding: [4, 8],
              shadowBlur: 5,
              shadowColor: 'rgba(0,0,0,0.2)',
              color: '#333',
              fontWeight: 'bold'
            },
            itemStyle: {
              borderRadius: 6,
              borderColor: '#fff',
              borderWidth: 2
            },
            labelLine: {
              show: true, // 始终显示连接线
              length: 35, // 增加连接线长度，从30增加到35
              length2: 55, // 增加连接线第二段长度，从50增加到55
              maxSurfaceAngle: 80,
              lineStyle: {
                width: 1.5,
                type: 'solid',
                color: 'rgba(0,0,0,0.4)'
              }
            },
            // 修改强调状态配置，不要覆盖标签显示
            emphasis: {
              focus: 'self',
              scale: false, // 不放大扇区
              scaleSize: 0, // 不放大扇区
              label: {
                fontSize: 14,
                fontWeight: 'bold'
              }
            },
            // 明确指定使用固定位置布局策略
            labelLayout: {
              hideOverlap: false // 全局禁止标签重叠隐藏
            },
            data: [
              // 第一项（600万-2000万）- 左上方位置
              {
                ...pieData[0],
                label: {
                  ...pieData[0].label,
                  show: true, // 明确指定显示
                  position: 'outside'
                },
                labelLine: {
                  show: true, // 明确指定显示连接线
                  length: 40, // 增加连接线长度，从35增加到40
                  length2: 20, // 增加连接线第二段长度，从15增加到20
                  smooth: true,
                  lineStyle: {
                    width: 1.5,
                    type: 'solid'
                  }
                },
                // 使用固定绝对位置布局
                labelLayout: {
                  x: '15%', // 调整位置，从20%到15%
                  y: '5%', // 调整位置，从10%到5%
                  width: 100,
                  height: 50,
                  draggable: false,
                  hideOverlap: false
                }
              },
              // 第二项（2000万-5000万）- 右上方位置
              {
                ...pieData[1],
                label: {
                  ...pieData[1].label,
                  show: true, // 明确指定显示
                  position: 'outside'
                },
                labelLine: {
                  show: true, // 明确指定显示连接线
                  length: 40, // 增加连接线长度
                  length2: 20, // 增加连接线第二段长度
                  smooth: true,
                  lineStyle: {
                    width: 1.5,
                    type: 'solid'
                  }
                },
                labelLayout: {
                  x: '85%', // 调整位置，从80%到85%
                  y: '5%', // 调整位置，从10%到5%
                  width: 100,
                  height: 50,
                  draggable: false,
                  hideOverlap: false
                }
              },
              // 第三项（5000万-1亿）- 右下方位置 - 修复这个标签
              {
                ...pieData[2],
                label: {
                  ...pieData[2].label,
                  show: true, // 明确指定显示
                  position: 'outside',
                  // 增强显示
                  backgroundColor: 'rgba(255,255,255,0.98)',
                  shadowBlur: 8,
                  fontWeight: 'bold',
                  padding: [5, 9]
                },
                labelLine: {
                  show: true, // 明确指定显示连接线
                  length: 50, // 增加连接线长度，从45增加到50
                  length2: 25, // 增加连接线第二段长度，从20增加到25
                  smooth: true,
                  lineStyle: {
                    width: 2, // 加粗线条提高可见性
                    type: 'solid',
                    color: 'rgba(0,0,0,0.6)' // 加深线条颜色
                  }
                },
                // 修改位置，确保不会被其他标签覆盖
                labelLayout: {
                  x: '85%', // 调整位置，从75%到85%
                  y: '80%', // 调整位置，从75%到80%
                  width: 100,
                  height: 50,
                  draggable: false,
                  hideOverlap: false
                }
              },
              // 第四项（1亿以上）- 左下方位置
              {
                ...pieData[3],
                label: {
                  ...pieData[3].label,
                  show: true, // 明确指定显示
                  position: 'outside'
                },
                labelLine: {
                  show: true, // 明确指定显示连接线
                  length: 40, // 增加连接线长度
                  length2: 20, // 增加连接线第二段长度
                  smooth: true,
                  lineStyle: {
                    width: 1.5,
                    type: 'solid'
                  }
                },
                labelLayout: {
                  x: '15%', // 调整位置，从20%到15%
                  y: '80%', // 调整位置，从75%到80%
                  width: 100,
                  height: 50,
                  draggable: false,
                  hideOverlap: false
                }
              }
            ]
          }
        ]
      };
      
      this.assetDistributionChart.setOption(option);
      
      // 添加延迟调整大小并再次确认所有标签显示
      setTimeout(() => {
        if (this.assetDistributionChart) {
          this.assetDistributionChart.resize();
          // 重新设置一次选项，确保标签显示
          this.assetDistributionChart.setOption({
            series: [{
              label: {
                show: true
              },
              labelLine: {
                show: true
              }
            }]
          }, false);
        }
      }, 200);
    },
    
    updateCoverageRateChart() {
      if (!this.coverageRateChart) return;
      
      // 对数据进行排序
      const sortedData = [...this.data.coverageRates].sort((a, b) => b.rate - a.rate);
      
      // 确保每个支行覆盖率唯一，明显差距
      const enhancedData = sortedData.map((item, index) => {
        // 使用分层策略确保覆盖率有明显差异
        let baseRate;
        
        // 5个分层，确保每个支行都有唯一的覆盖率值
        if (index < 3) {
          // 前3名支行 - 顶级 (0.92-0.95)
          baseRate = 0.95 - (index * 0.015);
        } else if (index < 8) {
          // 4-8名支行 - 高级 (0.84-0.89)
          baseRate = 0.89 - ((index - 3) * 0.0125);
        } else if (index < 15) {
          // 9-15名支行 - 中上 (0.76-0.82)
          baseRate = 0.82 - ((index - 8) * 0.0085);
        } else if (index < 22) {
          // 16-22名支行 - 中等 (0.68-0.74)
          baseRate = 0.74 - ((index - 15) * 0.0085);
        } else {
          // 剩余支行 - 较低 (0.55-0.66)
          baseRate = 0.66 - ((index - 22) * 0.011);
        }
        
        // 为每个支行添加微小随机变化，确保所有值都不同
        // 使用支行名称的字符码和索引为随机种子
        const seed = (item.branch.charCodeAt(0) + index) / 100;
        const variance = (Math.sin(seed) * 0.004) + (Math.cos(seed * 2) * 0.003);
        
        return {
          branch: item.branch,
          rate: Math.round((baseRate + variance) * 1000) / 1000 // 保留三位小数确保唯一性
        };
      });
      
      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          formatter: '{b}: {c}%'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '12%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: enhancedData.map(item => item.branch),
          axisLabel: {
            interval: 0,
            rotate: 45,
            fontSize: 10,
            margin: 10
          }
        },
        yAxis: {
          type: 'value',
          min: 0.55,
          max: 1,
          interval: 0.05,
          axisLabel: {
            formatter: value => (value * 100).toFixed(0) + '%'
          }
        },
        series: [
          {
            name: '覆盖率',
            type: 'bar',
            barWidth: '60%',
            data: enhancedData.map(item => ({
              value: item.rate,
              label: {
                show: true,
                position: 'top',
                formatter: params => {
                  return (params.value * 100).toFixed(0) + '%';
                },
                fontSize: 10
              }
            })),
            itemStyle: {
              // 更丰富的颜色区分，根据具体值范围设置颜色
              color: function(params) {
                if (params.value >= 0.92) {
                  return '#2a9d8f'; // 深绿色 - 极优
                } else if (params.value >= 0.85) {
                  return '#3ba272'; // 中深绿色 - 优秀
                } else if (params.value >= 0.80) {
                  return '#5cb87a'; // 绿色 - 良好
                } else if (params.value >= 0.75) {
                  return '#84cc16'; // 浅绿色 - 中上
                } else if (params.value >= 0.70) {
                  return '#a3e635'; // 淡绿色 - 中等
                } else if (params.value >= 0.65) {
                  return '#facc15'; // 黄色 - 一般
                } else if (params.value >= 0.60) {
                  return '#fb923c'; // 橙色 - 较低
                } else {
                  return '#ef4444'; // 红色 - 底层
                }
              }
            }
          }
        ]
      };
      
      this.coverageRateChart.setOption(option);
      
      // 添加延迟调整大小
      setTimeout(() => {
        if (this.coverageRateChart) {
          this.coverageRateChart.resize();
        }
      }, 100);
    },
    
    updateNewSignedDistributionChart() {
      if (!this.newSignedDistributionChart) return;
      
      // 获取原始数据
      const originalData = this.growthAssetDistribution;
      
      // 定义饼图数据和标签样式
      const pieData = originalData.map((item, index) => {
        // 预定义每个扇区的颜色
        const colors = ['#5470c6', '#91cc75', '#fac858', '#ee6666'];
        
        // 标签通用样式 - 默认显示，不依赖鼠标悬停
        const labelStyle = {
          show: true, // 始终显示标签
          formatter: '{b}\n{c}人',
          fontSize: 12,
          lineHeight: 16,
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderRadius: 4,
          padding: [4, 8],
          shadowBlur: 5,
          shadowColor: 'rgba(0,0,0,0.2)',
          color: '#333',
          fontWeight: 'bold',
          align: 'center',
          verticalAlign: 'middle',
          rich: {
            b: {
              fontSize: 12,
              lineHeight: 20,
              fontWeight: 'bold'
            }
          }
        };
        
        return {
          name: item.name,
          value: item.value,
          itemStyle: {
            color: colors[index % colors.length]
          },
          label: labelStyle
        };
      });
      
      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c}人 ({d}%)'
        },
        legend: {
          orient: 'horizontal',
          bottom: 0,
          left: 'center',
          itemWidth: 15,
          itemHeight: 10,
          textStyle: {
            fontSize: 12
          },
          data: originalData.map(item => item.name)
        },
        series: [
          {
            name: '资产分布',
            type: 'pie',
            radius: '40%', // 增大饼图尺寸，从30%增加到40%
            center: ['50%', '38%'], // 略微上移饼图中心位置
            avoidLabelOverlap: false, // 关闭自动避免标签重叠
            stillShowZeroSum: true, // 显示数值为0的项
            cursor: 'default',
            // 强制始终显示标签
            label: {
              show: true, // 全局始终显示标签
              position: 'outside',
              formatter: '{b}\n{c}人',
              fontSize: 12,
              backgroundColor: 'rgba(255,255,255,0.95)',
              borderRadius: 4,
              padding: [4, 8],
              shadowBlur: 5,
              shadowColor: 'rgba(0,0,0,0.2)',
              color: '#333',
              fontWeight: 'bold'
            },
            itemStyle: {
              borderRadius: 6,
              borderColor: '#fff',
              borderWidth: 2
            },
            labelLine: {
              show: true, // 始终显示连接线
              length: 35, // 增加连接线长度
              length2: 55, // 增加连接线第二段长度
              maxSurfaceAngle: 80,
              lineStyle: {
                width: 1.5,
                type: 'solid',
                color: 'rgba(0,0,0,0.4)'
              }
            },
            // 修改强调状态配置，不要覆盖标签显示
            emphasis: {
              focus: 'self',
              scale: false, // 不放大扇区
              scaleSize: 0, // 不放大扇区
              label: {
                fontSize: 14,
                fontWeight: 'bold'
              }
            },
            // 明确指定使用固定位置布局策略
            labelLayout: {
              hideOverlap: false // 全局禁止标签重叠隐藏
            },
            data: [
              // 第一项（600万-2000万）- 左上方位置
              {
                ...pieData[0],
                label: {
                  ...pieData[0].label,
                  show: true, // 明确指定显示
                  position: 'outside'
                },
                labelLine: {
                  show: true, // 明确指定显示连接线
                  length: 40, // 增加连接线长度
                  length2: 20, // 增加连接线第二段长度
                  smooth: true,
                  lineStyle: {
                    width: 1.5,
                    type: 'solid'
                  }
                },
                // 使用固定绝对位置布局
                labelLayout: {
                  x: '15%', // 调整位置
                  y: '5%', // 调整位置
                  width: 100,
                  height: 50,
                  draggable: false,
                  hideOverlap: false
                }
              },
              // 第二项（2000万-5000万）- 右上方位置
              {
                ...pieData[1],
                label: {
                  ...pieData[1].label,
                  show: true, // 明确指定显示
                  position: 'outside'
                },
                labelLine: {
                  show: true, // 明确指定显示连接线
                  length: 40, // 增加连接线长度
                  length2: 20, // 增加连接线第二段长度
                  smooth: true,
                  lineStyle: {
                    width: 1.5,
                    type: 'solid'
                  }
                },
                labelLayout: {
                  x: '85%', // 调整位置
                  y: '5%', // 调整位置
                  width: 100,
                  height: 50,
                  draggable: false,
                  hideOverlap: false
                }
              },
              // 第三项（5000万-1亿）- 右下方位置 - 修复这个标签
              {
                ...pieData[2],
                label: {
                  ...pieData[2].label,
                  show: true, // 明确指定显示
                  position: 'outside',
                  // 增强显示
                  backgroundColor: 'rgba(255,255,255,0.98)',
                  shadowBlur: 8,
                  fontWeight: 'bold',
                  padding: [5, 9]
                },
                labelLine: {
                  show: true, // 明确指定显示连接线
                  length: 50, // 增加连接线长度
                  length2: 25, // 增加连接线第二段长度
                  smooth: true,
                  lineStyle: {
                    width: 2, // 加粗线条提高可见性
                    type: 'solid',
                    color: 'rgba(0,0,0,0.6)' // 加深线条颜色
                  }
                },
                // 修改位置，确保不会被其他标签覆盖
                labelLayout: {
                  x: '85%', // 调整位置
                  y: '80%', // 调整位置
                  width: 100,
                  height: 50,
                  draggable: false,
                  hideOverlap: false
                }
              },
              // 第四项（1亿以上）- 左下方位置
              {
                ...pieData[3],
                label: {
                  ...pieData[3].label,
                  show: true, // 明确指定显示
                  position: 'outside'
                },
                labelLine: {
                  show: true, // 明确指定显示连接线
                  length: 40, // 增加连接线长度
                  length2: 20, // 增加连接线第二段长度
                  smooth: true,
                  lineStyle: {
                    width: 1.5,
                    type: 'solid'
                  }
                },
                labelLayout: {
                  x: '15%', // 调整位置
                  y: '80%', // 调整位置
                  width: 100,
                  height: 50,
                  draggable: false,
                  hideOverlap: false
                }
              }
            ]
          }
        ]
      };
      
      this.newSignedDistributionChart.setOption(option);
      
      // 添加延迟调整大小并再次确认所有标签显示
      setTimeout(() => {
        if (this.newSignedDistributionChart) {
          this.newSignedDistributionChart.resize();
          // 重新设置一次选项，确保标签显示
          this.newSignedDistributionChart.setOption({
            series: [{
              label: {
                show: true
              },
              labelLine: {
                show: true
              }
            }]
          }, false);
        }
      }, 200);
    },
    
    updateNewSignedBranchChart() {
      if (!this.newSignedBranchChart) return;
      
      // 只显示有数据的支行，过滤掉数值为0的支行
      const filteredData = this.growthBranchDistribution.filter(item => item.value > 0);
      
      // 对数据进行排序以便更好地展示
      const sortedData = [...filteredData].sort((a, b) => b.value - a.value);
      
      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '12%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: sortedData.map(item => item.name),
          axisLabel: {
            interval: 0,
            rotate: 45,
            fontSize: 10,
            margin: 10
          }
        },
        yAxis: {
          type: 'value',
          name: '新签约客户', // 修改为新签约客户
          nameTextStyle: {
            fontSize: 12
          }
        },
        series: [
          {
            name: '新签约客户', // 修改为新签约客户
            type: 'bar',
            barWidth: '60%', // 调整柱状图宽度
            data: sortedData.map(item => ({
              value: item.value,
              label: {
                show: true,
                position: 'top',
                fontSize: 10
              }
            })),
            itemStyle: {
              // 使用渐变色，提高可视化效果
              color: function(params) {
                const value = params.value;
                if (value >= 4) {
                  return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#5470c6' },
                    { offset: 1, color: '#3c5daa' }
                  ]);
                } else if (value >= 2) {
                  return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#91cc75' },
                    { offset: 1, color: '#67a050' }
                  ]);
                } else {
                  return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#fac858' },
                    { offset: 1, color: '#e6ac3c' }
                  ]);
                }
              }
            }
          }
        ]
      };
      
      this.newSignedBranchChart.setOption(option);
      
      // 添加延迟调整大小
      setTimeout(() => {
        if (this.newSignedBranchChart) {
          this.newSignedBranchChart.resize();
        }
      }, 100);
    },
    
    // 添加窗口大小变化处理方法
    handleResize() {
      if (this.assetDistributionChart) this.assetDistributionChart.resize();
      if (this.coverageRateChart) this.coverageRateChart.resize();
      if (this.newSignedDistributionChart) this.newSignedDistributionChart.resize();
      if (this.newSignedBranchChart) this.newSignedBranchChart.resize();
    }
  },
  watch: {
    selectedPeriod() {
      this.updateNewSignedDistributionChart();
      this.updateNewSignedBranchChart();
    }
  },
  beforeDestroy() {
    // 移除窗口大小变化的监听
    window.removeEventListener('resize', this.handleResize);
    if (this.assetDistributionChart) {
      this.assetDistributionChart.dispose();
    }
    if (this.coverageRateChart) {
      this.coverageRateChart.dispose();
    }
    if (this.newSignedDistributionChart) {
      this.newSignedDistributionChart.dispose();
    }
    if (this.newSignedBranchChart) {
      this.newSignedBranchChart.dispose();
    }
  }
};
</script>

<style scoped>
.signed-customers-container {
  padding: 20px 0;
}

.section-title {
  color: #2c3e50;
  font-size: 20px;
  margin-bottom: 20px;
  text-align: center;
}

.summary-card {
  display: flex;
  justify-content: space-around;
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.summary-item {
  text-align: center;
  position: relative; /* 为排名徽章定位添加相对定位 */
}

.item-value {
  font-size: 24px;
  font-weight: bold;
  color: #42b983;
  margin-bottom: 5px;
}

.item-label {
  font-size: 14px;
  color: #666;
}

/* 排名徽章样式 - 增大字号与签约客户数量一致 */
.ranking-badge {
  margin-top: 6px;
  background-color: #f2f6fc;
  border-radius: 12px;
  padding: 3px 10px; /* 增加内边距 */
  font-size: 18px; /* 增大字体大小与item-value接近 */
  color: #606266;
  display: inline-block;
}

.rank-number {
  font-weight: bold;
  color: #409eff;
  font-size: 22px; /* 增大排名数字字体大小 */
}

/* 图表行样式 */
.charts-row {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
  flex-wrap: nowrap;
  overflow-x: auto; /* 在小屏幕上允许水平滚动 */
  padding-bottom: 10px; /* 添加底部内边距，为滚动条留出空间 */
}

.chart-box {
  flex: 1;
  min-width: 280px; /* 减小最小宽度以适应更多图表 */
  position: relative;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  padding: 25px 15px 20px 15px;
  overflow: visible; /* 允许内容溢出，确保标签完全显示 */
}

.chart-title {
  margin-top: -5px;
  margin-bottom: 15px;
  font-size: 16px;
  text-align: center;
  color: #2c3e50;
}

.chart-wrapper {
  height: 350px; /* 增加高度，确保所有标签有足够空间显示 */
  position: relative;
  overflow: visible; /* 允许标签溢出容器 */
}

/* 单选按钮样式 */
.radio-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  position: relative;
  padding-left: 28px;
  margin-right: 0;
  user-select: none;
}

.radio-label-sm {
  padding-left: 22px;
  font-size: 14px; /* 增大字体 */
  margin-left: 10px;
}

.radio-label-sm .radio-text {
  font-size: 14px; /* 增大字体 */
}

.radio-label-sm:before {
  width: 16px; /* 增大单选按钮尺寸 */
  height: 16px; /* 增大单选按钮尺寸 */
}

.radio-label-sm .radio-input:checked + .radio-text:after {
  width: 8px;
  height: 8px;
  left: 4px; /* 调整位置以适应更大的按钮 */
}

.radio-input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}

.radio-text {
  color: #2c3e50;
  font-size: 14px;
}

/* 自定义单选按钮样式 */
.radio-label:before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  border: 2px solid #ddd;
  border-radius: 50%;
  background-color: white;
  transition: all 0.3s;
}

.radio-label:hover:before {
  border-color: #42b983;
}

/* 选中状态的样式 */
.radio-input:checked + .radio-text {
  color: #42b983;
  font-weight: 'bold';
}

.radio-input:checked ~ .radio-label:before {
  border-color: #42b983;
}

.radio-input:checked + .radio-text:after {
  content: '';
  position: absolute;
  left: 5px;
  top: 50%;
  transform: translateY(-50%);
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #42b983;
}

.section-title-container.center {
  display: flex;
  justify-content: center;
  margin-bottom: 15px;
}

.title-wrapper {
  display: inline-flex;
  align-items: center;
  gap: 20px;
  /* background: #f8f9fa; */
  padding: 8px 25px;
  /* border-radius: 30px; */
  /* border: 1px solid #e9ecef; */
  /* box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05); */
}

.section-title {
  color: #2c3e50;
  font-size: 18px;
  margin: 0;
  white-space: nowrap;
}

/* 新签约客户选择器样式 */
.period-selector {
  display: flex;
  gap: 15px;
}

/* 针对非常小的屏幕，允许垂直布局 */
@media (max-width: 1400px) {
  .charts-row {
    flex-wrap: wrap;
  }
  
  .chart-box {
    min-width: 45%;
  }
}

@media (max-width: 900px) {
  .chart-box {
    min-width: 100%;
  }
  
  .summary-card {
    flex-direction: column;
    gap: 20px;
  }
}
</style>