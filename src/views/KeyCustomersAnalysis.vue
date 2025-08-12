<template>
    <div class="key-customers-dashboard">
      <h1 class="dashboard-title">
        重点客户数据分析
        <span class="role-tag">{{ currentRoleName }}视图</span>
      </h1>
      
      <!-- 有权限内容 -->
      <div>
        <!-- 根据不同角色显示数据范围提示 -->
        <div class="role-indicator">
          <i class="fas fa-filter"></i>
          {{ roleFilterText }}
        </div>
        
        <!-- 第一行：重点客户数据和降级客户分析 -->
        <div class="main-data-row">
          <!-- 重点客户数据列表 - 放在最左侧，加强一体化 -->
          <div class="stats-and-charts-container">
            <!-- 重点客户数据 -->
            <div class="customer-stats-section">
              <h2 class="section-title">
                重点客群维护（{{ currentDate }})
              </h2>
              <div class="customer-stats-list">
                <div class="customer-stat-item">
                  <div class="stat-label">月日均600万企业家</div>
                  <div class="stat-value">{{ customerData.high600w }}</div>
                </div>
                <div class="customer-stat-item">
                  <div class="stat-label">400-600万企业家</div>
                  <div class="stat-value">{{ customerData.mid400to600w }}</div>
                </div>
                <div class="customer-stat-item">
                  <div class="stat-label">400万以下企业家</div>
                  <div class="stat-value">{{ customerData.below400w }}</div>
                </div>
                <div class="customer-stat-item">
                  <div class="stat-label">上月时点曾达600万</div>
                  <div class="stat-value">{{ customerData.reached600w }}</div>
                </div>
                <div class="customer-stat-item">
                  <div class="stat-label">六高客户</div>
                  <div class="stat-value">{{ customerData.sixHighCustomers }}</div>
                </div>
              </div>
            </div>
            
            <!-- 降级客户分析 - 两个图表 -->
            <div class="downgrade-charts-section">
              <h2 class="section-title">
                客户降级 （{{ currentDate_month }})
                <div class="info-tooltip">
                  <i class="fas fa-info-circle"></i>
                  <span class="tooltip-text">展示不同时间段内降级的客户数量</span>
                </div>
              </h2>
              
              <div class="downgrade-charts">
                <div class="chart-wrapper downgrade-chart">
                  <!-- 将总数显示移到标题上方 -->
                  <div class="total-count-container">
                    <span class="total-count">{{ totalDowngradedCustomers }}</span>
                  </div>
                  <h3 class="chart-title">
                    降级客户数量
                  </h3>
                  <div class="chart" ref="downgradedCustomersChart"></div>
                </div>
                
                <div class="chart-wrapper downgrade-chart">
                  <h3 class="chart-title">降级客户分布</h3>
                  <div class="period-selector radio-group">
                    <label class="radio-label" v-for="(period, index) in downgradePeriods" :key="index">
                      <input 
                        type="radio" 
                        :value="period.value" 
                        v-model="selectedDowngradePeriod"
                        @change="updateDowngradedByBranchChart()"
                        class="radio-input"
                      >
                      <span class="radio-text">{{ period.label }}</span>
                    </label>
                  </div>
                  <div class="chart" ref="downgradedByBranchChart"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 私银产品分析（四个图表一排显示） -->
        <div class="analysis-section">
          <h2 class="section-title">
            私银产品分析
            <div class="info-tooltip">
              <i class="fas fa-info-circle"></i>
              <span class="tooltip-text">私银遴选和理财产品余额与销量数据</span>
            </div>
          </h2>
          
          <div class="single-row-charts">
            <!-- 私银遴选余额趋势 -->
            <div class="chart-wrapper quarter-width">
              <h3 class="chart-title small-title">私银遴选余额趋势</h3>
              <div class="chart tiny-chart" ref="selectionBalanceChart"></div>
            </div>
            
            <!-- 私银理财余额趋势 -->
            <div class="chart-wrapper quarter-width">
              <h3 class="chart-title small-title">私银理财余额趋势</h3>
              <div class="chart tiny-chart" ref="wealthBalanceChart"></div>
            </div>
            
            <!-- 私银遴选销量支行分布 -->
            <div class="chart-wrapper quarter-width">
              <h3 class="chart-title small-title">私银遴选销量</h3>
              <div class="period-selector mini">
                <button 
                  v-for="(period, index) in timePeriods" 
                  :key="index"
                  :class="['period-btn tiny', { active: selectedSelectionPeriod === period.value }]"
                  @click="selectedSelectionPeriod = period.value; updateSelectionByBranchChart()"
                >
                  {{ period.label }}
                </button>
              </div>
              <div class="chart tiny-chart" ref="selectionByBranchChart"></div>
            </div>
            
            <!-- 私银理财销量支行分布 -->
            <div class="chart-wrapper quarter-width">
              <h3 class="chart-title small-title">私银理财销量</h3>
              <div class="period-selector mini">
                <button 
                  v-for="(period, index) in timePeriods" 
                  :key="index"
                  :class="['period-btn tiny', { active: selectedWealthPeriod === period.value }]"
                  @click="selectedWealthPeriod = period.value; updateWealthByBranchChart()"
                >
                  {{ period.label }}
                </button>
              </div>
              <div class="chart tiny-chart" ref="wealthByBranchChart"></div>
            </div>
          </div>
        </div>
        
        <!-- 添加角色切换器 -->
        <role-switcher @role-changed="handleRoleChange" />
      </div>
    </div>
  </template>
  
  <script>
  import * as echarts from 'echarts';
  import { mapGetters } from 'vuex';
  import RoleSwitcher from '@/components/RoleSwitcher.vue';
  
  export default {
    name: 'KeyCustomersAnalysis',
    components: {
      RoleSwitcher
    },
    props: {
      isDashboardMode: {
        type: Boolean,
        default: false
      }
    },
    created() {
      // 检测是否在大屏模式下
      if (this.$route.query.mode === 'dashboard') {
        document.body.classList.add('dashboard-mode');
      }
      
      // 禁用 "你似乎尚未在此存储库中设置测试" 提示
      if (window.sessionStorage) {
        window.sessionStorage.setItem('vscode-test-notification', 'dismissed');
      }
      
      // 初始化支行性能因子 - 使不同支行有明显差异
      this.initBranchPerformanceFactors();
      
      // 初始化东山支行网点数据
      this.initEastMountainOutlets();
      
      // 初始化客户经理数据
      this.initCustomerManagers();
    },
    beforeDestroy() {
      // 离开页面时移除类
      document.body.classList.remove('dashboard-mode');
    },
    data() {
      return {
        // 客户分类数据
        customerData: {
          high600w: 285,
          mid400to600w: 432,
          below400w: 678,
          reached600w: 138,
          sixHighCustomers: 96
        },
        
        // 当前日期
        currentDate: this.formatDate(new Date()),
        currentDate_month: this.formatYearMonth(new Date()),
        // 降级客户时间段选项
        downgradePeriods: [
          { label: '1个月内', value: '1month' },
          { label: '3个月内', value: '3month' },
          { label: '6个月内', value: '6month' },
          { label: '12个月内', value: '12month' },
          { label: '全部（24个月）', value: '24month' }
        ],
        selectedDowngradePeriod: '1month',
        
        // 私银产品时间段选项
        timePeriods: [
          { label: '本日', value: 'day' },
          { label: '本月', value: 'month' },
          { label: '本年', value: 'year' }
        ],
        selectedSelectionPeriod: 'month',
        selectedWealthPeriod: 'month',
        
        // 分行列表 (支行用户可见)
        branches: [
          '一支', '二支', '东山', '德政', '同福', '琶州数字', '云山', '荔湾', '西华', 
          '北京', '大德', '流花', '环城', '天河', '芳村', '开发区', '三支', '高新', 
          '花城', '东城', '粤秀', '五羊', '南方', '天平架', '海印', '花都', '从化', 
          '番禺', '南沙', '华南', '增城', '新塘'
        ],
        
        // 东山支行网点列表 (分行用户可见)
        eastMountainOutlets: [
          { id: 'ds01', name: '东山支行营业室' },
          { id: 'ds02', name: '东山庙前直街支行' },
          { id: 'ds03', name: '东山农林下路支行' },
          { id: 'ds04', name: '东山署前路支行' },
          { id: 'ds05', name: '东山龟岗大道支行' },
          { id: 'ds06', name: '东山五羊新城支行' },
          { id: 'ds07', name: '东山中山二路支行' },
          { id: 'ds08', name: '东山达道路支行' },
          { id: 'ds09', name: '东山共和西路支行' },
          { id: 'ds10', name: '东山寺右南路支行' },
          { id: 'ds11', name: '东山新河浦支行' }
        ],
        
        // 客户经理列表 (网点用户可见)
        customerManagers: [],
        
        // 预设销量性能因子 - 使数据有明显差异
        branchPerformanceFactors: {
          selectionProduct: {},
          wealthProduct: {}
        },
        outletPerformanceFactors: {
          selectionProduct: {},
          wealthProduct: {}
        },
        managerPerformanceFactors: {
          selectionProduct: {},
          wealthProduct: {}
        },
        
        // 图表实例
        downgradedCustomersChart: null,
        downgradedByBranchChart: null,
        selectionBalanceChart: null,
        selectionByBranchChart: null,
        wealthBalanceChart: null,
        wealthByBranchChart: null,
        
        // 存储上一次的角色状态，用于检测变化
        previousRoleState: {
          isBranch: false,
          isDivision: false, 
          isOutlet: false
        }
      };
    },
    computed: {
      // 用户角色相关计算属性
      ...mapGetters('user', [
        'isBranch',
        'isDivision', 
        'isOutlet',
        'currentRoleName',
        'roleLevel'
      ]),
      
      // 根据角色显示不同的数据筛选提示
      roleFilterText() {
        if (this.isBranch) return '当前显示: 全部支行数据';
        if (this.isDivision) return '当前显示: 东山支行所有网点数据';
        if (this.isOutlet) return '当前显示: 本网点所有客户经理数据';
        return '当前显示: 受限数据';
      },
      
      // 根据用户角色筛选的可见数据
      visibleEntities() {
        if (this.isBranch) {
          // 支行用户可以看所有分行数据
          return this.branches.map(name => ({ name }));
        } else if (this.isDivision) {
          // 分行用户可以看自己下属的网点数据
          return this.eastMountainOutlets;
        } else if (this.isOutlet) {
          // 网点用户可以看自己的客户经理数据
          return this.customerManagers;
        } else {
          // 其他用户无权限，返回空数组
          return [];
        }
      },
      
      // 调整客户数据显示
      adjustedCustomerData() {
        const data = {...this.customerData};
        
        // 如果是分行用户，展示30%左右的数据
        if (this.isDivision) {
          return {
            high600w: Math.floor(data.high600w * 0.3),
            mid400to600w: Math.floor(data.mid400to600w * 0.3),
            below400w: Math.floor(data.below400w * 0.3),
            reached600w: Math.floor(data.reached600w * 0.3),
            sixHighCustomers: Math.floor(data.sixHighCustomers * 0.3)
          };
        }
        
        // 如果是网点用户，展示10%左右的数据
        if (this.isOutlet) {
          return {
            high600w: Math.floor(data.high600w * 0.1),
            mid400to600w: Math.floor(data.mid400to600w * 0.1),
            below400w: Math.floor(data.below400w * 0.1),
            reached600w: Math.floor(data.reached600w * 0.1),
            sixHighCustomers: Math.floor(data.sixHighCustomers * 0.1)
          };
        }
        
        return data;
      },
      
      // 计算降级客户总数
      totalDowngradedCustomers() {
        // 获取根据用户角色调整后的数据
        let data = [35, 48, 62, 78, 92];
        
        if (this.isDivision) {
          data = data.map(val => Math.floor(val * 0.3));
        } else if (this.isOutlet) {
          data = data.map(val => Math.floor(val * 0.1));
        }
        
        // 计算总和
        return data.reduce((sum, val) => sum + val, 0);
      }
    },
    mounted() {
      this.initCharts();
      window.addEventListener('resize', this.handleResize);
      
      // 保存初始角色状态
      this.previousRoleState = {
        isBranch: this.isBranch,
        isDivision: this.isDivision,
        isOutlet: this.isOutlet
      };
    },
    beforeDestroy() {
      window.removeEventListener('resize', this.handleResize);
      this.disposeCharts();
    },
    watch: {
      // 监听角色变化
      isBranch(newVal, oldVal) {
        if (newVal !== oldVal) {
          this.refreshDataOnRoleChange();
        }
      },
      isDivision(newVal, oldVal) {
        if (newVal !== oldVal) {
          this.refreshDataOnRoleChange();
        }
      },
      isOutlet(newVal, oldVal) {
        if (newVal !== oldVal) {
          this.refreshDataOnRoleChange();
        }
      }
    },
    methods: {
      // 处理角色切换事件
      handleRoleChange() {
        // 检查角色是否有变化
        if (this.previousRoleState.isBranch !== this.isBranch ||
            this.previousRoleState.isDivision !== this.isDivision ||
            this.previousRoleState.isOutlet !== this.isOutlet) {
          
          // 更新先前角色状态
          this.previousRoleState = {
            isBranch: this.isBranch,
            isDivision: this.isDivision,
            isOutlet: this.isOutlet
          };
          
          // 刷新数据和图表
          this.refreshDataOnRoleChange();
        }
      },
      
      // 角色变化时刷新数据和图表
      refreshDataOnRoleChange() {
        // 等待DOM更新
        this.$nextTick(() => {
          // 销毁现有图表
          this.disposeCharts();
          
          // 初始化客户经理数据 - 确保在角色为网点用户时有正确的数据
          this.initCustomerManagers();
          
          // 重新初始化图表
          this.initCharts();
          
          console.log('角色已切换，数据已更新', this.currentRoleName);
        });
      },
      
      // 格式化日期为 YYYY-MM-DD
      formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      },
  
      formatYearMonth(date) {
        const year = date.getFullYear();
        const month = date.getMonth() + 1; // JavaScript月份从0开始，需要+1
        return `${year}年${month}月`;
      },
      // 获取实体类型标签
      getEntityTypeLabel() {
        if (this.isBranch) return '分行';
        if (this.isDivision) return '网点';
        if (this.isOutlet) return '客户经理';
        return '';
      },
      
      // 初始化支行性能因子，使各支行数据有差异
      initBranchPerformanceFactors() {
        this.branches.forEach(branch => {
          // 私银遴选产品性能因子 (0.5-3.0)
          this.branchPerformanceFactors.selectionProduct[branch] = 
            0.5 + Math.floor(Math.random() * 25) / 10;
              
          // 私银理财产品性能因子 (0.5-3.0)
          this.branchPerformanceFactors.wealthProduct[branch] = 
            0.5 + Math.floor(Math.random() * 25) / 10;
        });
        
        // 确保某些支行在两个产品上有明显差异
        const specialBranches = ['一支', '二支', '东山', '天河', '高新', '花城'];
        specialBranches.forEach(branch => {
          // 随机给一些支行大幅提高某产品的性能因子
          if (Math.random() > 0.5) {
            this.branchPerformanceFactors.selectionProduct[branch] += 1.5;
          } else {
            this.branchPerformanceFactors.wealthProduct[branch] += 1.5;
          }
        });
      },
      
      // 初始化东山支行网点性能因子
      initEastMountainOutlets() {
        this.eastMountainOutlets.forEach(outlet => {
          // 私银遴选产品性能因子 (0.5-3.0)
          this.outletPerformanceFactors.selectionProduct[outlet.id] = 
            0.5 + Math.floor(Math.random() * 25) / 10;
              
          // 私银理财产品性能因子 (0.5-3.0)
          this.outletPerformanceFactors.wealthProduct[outlet.id] = 
            0.5 + Math.floor(Math.random() * 25) / 10;
        });
        
        // 确保某些网点在两个产品上有明显差异
        const specialOutlets = ['ds01', 'ds03', 'ds05', 'ds06', 'ds08'];
        specialOutlets.forEach(outletId => {
          // 随机给一些网点大幅提高某产品的性能因子
          if (Math.random() > 0.5) {
            this.outletPerformanceFactors.selectionProduct[outletId] += 1.5;
          } else {
            this.outletPerformanceFactors.wealthProduct[outletId] += 1.5;
          }
        });
      },
      
      // 初始化客户经理数据
      initCustomerManagers() {
        // 客户经理列表 (网点用户可见)
        this.customerManagers = [
          { id: 'cm01', name: '王明', outletId: 'ds01', customers: 18 },
          { id: 'cm02', name: '李红', outletId: 'ds01', customers: 16 },
          { id: 'cm03', name: '张伟', outletId: 'ds01', customers: 14 },
          { id: 'cm04', name: '刘芳', outletId: 'ds01', customers: 28 },
          { id: 'cm05', name: '陈强', outletId: 'ds01', customers: 24 },
          { id: 'cm06', name: '赵丽', outletId: 'ds02', customers: 23 },
          { id: 'cm07', name: '钱磊', outletId: 'ds02', customers: 22 },
          { id: 'cm08', name: '孙慧', outletId: 'ds03', customers: 22 },
          { id: 'cm09', name: '周鹏', outletId: 'ds03', customers: 20 },
          { id: 'cm10', name: '吴婷', outletId: 'ds04', customers: 19 },
          { id: 'cm11', name: '郑阳', outletId: 'ds05', customers: 25 },
          { id: 'cm12', name: '冯洁', outletId: 'ds06', customers: 27 }
        ];
        
        // 为客户经理生成性能因子
        this.customerManagers.forEach(manager => {
          this.managerPerformanceFactors.selectionProduct[manager.id] = 
            0.5 + Math.floor(Math.random() * 25) / 10;
              
          this.managerPerformanceFactors.wealthProduct[manager.id] = 
            0.5 + Math.floor(Math.random() * 25) / 10;
        });
      },
      
      initCharts() {
        // 初始化各个图表
        this.downgradedCustomersChart = echarts.init(this.$refs.downgradedCustomersChart);
        this.downgradedByBranchChart = echarts.init(this.$refs.downgradedByBranchChart);
        this.selectionBalanceChart = echarts.init(this.$refs.selectionBalanceChart);
        this.selectionByBranchChart = echarts.init(this.$refs.selectionByBranchChart);
        this.wealthBalanceChart = echarts.init(this.$refs.wealthBalanceChart);
        this.wealthByBranchChart = echarts.init(this.$refs.wealthByBranchChart);
        
        // 更新图表数据
        this.updateDowngradedCustomersChart();
        this.updateDowngradedByBranchChart();
        this.updateSelectionBalanceChart();
        this.updateSelectionByBranchChart();
        this.updateWealthBalanceChart();
        this.updateWealthByBranchChart();
      },
      
      // 处理窗口大小变化
      handleResize() {
        this.downgradedCustomersChart && this.downgradedCustomersChart.resize();
        this.downgradedByBranchChart && this.downgradedByBranchChart.resize();
        this.selectionBalanceChart && this.selectionBalanceChart.resize();
        this.selectionByBranchChart && this.selectionByBranchChart.resize();
        this.wealthBalanceChart && this.wealthBalanceChart.resize();
        this.wealthByBranchChart && this.wealthByBranchChart.resize();
      },
      
      // 清理图表实例
      disposeCharts() {
        this.downgradedCustomersChart && this.downgradedCustomersChart.dispose();
        this.downgradedByBranchChart && this.downgradedByBranchChart.dispose();
        this.selectionBalanceChart && this.selectionBalanceChart.dispose();
        this.selectionByBranchChart && this.selectionByBranchChart.dispose();
        this.wealthBalanceChart && this.wealthBalanceChart.dispose();
        this.wealthByBranchChart && this.wealthByBranchChart.dispose();
        
        this.downgradedCustomersChart = null;
        this.downgradedByBranchChart = null;
        this.selectionBalanceChart = null;
        this.selectionByBranchChart = null;
        this.wealthBalanceChart = null;
        this.wealthByBranchChart = null;
      },
      
      // 更新降级客户数量分布图表
      updateDowngradedCustomersChart() {
        if (!this.$refs.downgradedCustomersChart) return;
        
        // 根据用户角色调整数据
        let data = [35, 48, 62, 78, 92];
        
        if (this.isDivision) {
          data = data.map(val => Math.floor(val * 0.3));
        } else if (this.isOutlet) {
          data = data.map(val => Math.floor(val * 0.1));
        }
        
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
            bottom: '3%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: ['1个月内', '1-3个月', '4-6个月', '7-12个月', '13-24个月'],
            axisLabel: {
              interval: 0,
              rotate: 30
            }
          },
          yAxis: {
            type: 'value',
            name: '降级客户数'
          },
          series: [{
            name: '降级客户数',
            type: 'bar',
            data: data,
            itemStyle: {
              color: function(params) {
                // 为不同时间段设置不同颜色
                const colors = ['#e74c3c', '#e67e22', '#f39c12', '#f1c40f', '#95a5a6'];
                return colors[params.dataIndex];
              }
            },
            // 添加标签显示数值
            label: {
              show: true,
              position: 'top',
              formatter: '{c}',
              fontSize: 12,
              fontWeight: 'bold',
              color: '#333'
            }
          }]
        };
        
        this.downgradedCustomersChart && this.downgradedCustomersChart.setOption(option);
      },
      
      // 更新降级客户分布图表 - 根据角色筛选数据
      updateDowngradedByBranchChart() {
        if (!this.$refs.downgradedByBranchChart) return;
        
        // 生成随机数据用于展示，实际应从API获取
        const generateRandomData = () => {
          const baseValue = this.selectedDowngradePeriod === '1month' ? 2 : 
                          this.selectedDowngradePeriod === '3month' ? 5 : 
                          this.selectedDowngradePeriod === '6month' ? 8 : 
                          this.selectedDowngradePeriod === '12month' ? 12 : 15;
          
          // 根据用户角色获取可见实体
          const entities = this.visibleEntities;
          
          // 调整网点用户看到的客户经理数据
          let scale = 1;
          if (this.isOutlet) {
            scale = 0.3; // 网点用户看到的客户经理数据规模较小
          }
          
          return entities.map(entity => {
            return {
              name: entity.name,
              value: Math.floor(Math.random() * baseValue * scale) + 1
            };
          }).sort((a, b) => b.value - a.value);
        };
        
        const data = generateRandomData();
        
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
            bottom: '20%', // 增加底部空间，用于显示X轴标签
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: data.map(item => item.name),
            axisLabel: {
              interval: 0,
              rotate: 45, // 旋转标签防止重叠
              fontSize: 10
            }
          },
          yAxis: {
            type: 'value',
            name: '降级客户数'
          },
          series: [{
            name: '降级客户数',
            type: 'bar',
            data: data.map(item => item.value),
            itemStyle: {
              color: '#3498db'
            },
            // 显示数值标签
            label: {
              show: true,
              position: 'top',
              fontSize: 10,
              fontWeight: 'bold',
              color: '#333'
            }
          }],
          // 添加数据缩放组件，以便在大量数据时导航
          dataZoom: [{
            type: 'slider',
            xAxisIndex: 0,
            filterMode: 'weakFilter',
            height: 20,
            bottom: 0,
            start: 0,
            end: this.visibleEntities.length > 10 ? 50 : 100, // 多于10个显示前50%，否则显示全部
            handleIcon: 'path://M306.1,413c0,2.2-1.8,4-4,4h-59.8c-2.2,0-4-1.8-4-4V200.8c0-2.2,1.8-4,4-4h59.8c2.2,0,4,1.8,4,4V413z',
            handleSize: '110%'
          }]
        };
        
        this.downgradedByBranchChart && this.downgradedByBranchChart.setOption(option);
      },
      
      updateSelectionBalanceChart() {
        if (!this.$refs.selectionBalanceChart) return;
        
        const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
        const data = [182.5, 191.3, 204.8, 215.6, 229.7, 248.3, 256.2, 269.5, 282.1, 295.6, 308.2, 320.5];
        const growthRate = [2.1, 4.5, 7.0, 12.3, 15.8, 18.2, 22.6, 25.1, 28.7, 32.5, 35.2, 38.8];
        
        // 根据用户角色调整数据
        let adjustedData = [...data];
        let adjustedGrowthRate = [...growthRate];
        
        if (this.isDivision) {  // 分行用户只能看到网点数据
          // 分行用户只能看到单个网点数据，调整为原始值的10-15%左右
          const factor = 0.1 + Math.random() * 0.05;
          adjustedData = data.map(val => (val * factor).toFixed(1));
          adjustedGrowthRate = growthRate.map(val => (val * 0.9).toFixed(1));
        } else if (this.isOutlet) {  // 网点用户看到客户经理数据
          // 网点用户看到的数据更小，调整为原始值的3-6%左右
          const factor = 0.03 + Math.random() * 0.03;
          adjustedData = data.map(val => (val * factor).toFixed(1));
          adjustedGrowthRate = growthRate.map(val => (val * 0.8).toFixed(1));
        }
        
        const option = {
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'cross',
              crossStyle: {
                color: '#999'
              }
            }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '20%',
            top: '10%',
            containLabel: true
          },
          legend: {
            data: ['余额(亿元)', '增长率(%)'],
            textStyle: {
              fontSize: 10
            },
            bottom: 0,
            itemWidth: 10,
            itemHeight: 10,
            padding: [5, 10]
          },
          xAxis: {
            type: 'category',
            data: months,
            axisLabel: {
              fontSize: 9,
              interval: 1,
              rotate: 45
            },
            axisPointer: {
              type: 'shadow'
            }
          },
          yAxis: [
            {
              type: 'value',
              name: '余额(亿元)',
              min: 0,
              interval: this.isOutlet ? 5 : 50,
              axisLabel: {
                formatter: '{value}',
                fontSize: 9
              }
            },
            {
              type: 'value',
              name: '增长率(%)',
              min: 0,
              max: 50,
              interval: 10,
              axisLabel: {
                formatter: '{value}%',
                fontSize: 9
              }
            }
          ],
          series: [
            {
              name: '余额(亿元)',
              type: 'bar',
              data: adjustedData,
              itemStyle: {
                color: '#3498db'
              }
            },
            {
              name: '增长率(%)',
              type: 'line',
              yAxisIndex: 1,
              data: adjustedGrowthRate,
              itemStyle: {
                color: '#2ecc71'
              }
            }
          ]
        };
        
        this.selectionBalanceChart && this.selectionBalanceChart.setOption(option);
      },
      
      // 更新私银遴选销量分布图表
      updateSelectionByBranchChart() {
        if (!this.$refs.selectionByBranchChart) return;
        
        // 使用性能因子生成有差异的数据
        const generateRandomData = () => {
          const baseValue = this.selectedSelectionPeriod === 'day' ? 5 : 
                          this.selectedSelectionPeriod === 'month' ? 35 : 240;
          
          // 根据用户角色筛选
          const entities = this.visibleEntities;
          
          // 选择适当的性能因子和比例
          let factorSource = null;
          let entityIdField = 'name';
          let scale = 1;
          
          if (this.isBranch) {
            factorSource = this.branchPerformanceFactors.selectionProduct;
          } else if (this.isDivision) {
            factorSource = this.outletPerformanceFactors.selectionProduct;
            entityIdField = 'id';
          } else if (this.isOutlet) {
            factorSource = this.managerPerformanceFactors.selectionProduct;
            entityIdField = 'id';
            scale = 0.3; // 网点用户看到的客户经理数据规模较小
          }
          
          return entities.map(entity => {
            const factorKey = entity[entityIdField];
            const factor = factorSource[factorKey] || 1;
            
            return {
              name: entity.name,
              value: Math.floor((Math.random() * 0.5 + 0.7) * baseValue * factor * scale)
            };
          }).sort((a, b) => b.value - a.value);
        };
        
        const data = generateRandomData();
        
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
            bottom: '20%', // 增加底部空间，用于显示X轴标签
            top: '10%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: data.map(item => item.name),
            axisLabel: {
              interval: 0,
              rotate: 45, // 旋转标签防止重叠
              fontSize: 9
            }
          },
          yAxis: {
            type: 'value',
            name: '销量(万元)',
            axisLabel: {
              fontSize: 9
            }
          },
          series: [{
            name: '销量(万元)',
            type: 'bar',
            data: data.map(item => item.value),
            itemStyle: {
              color: '#3498db'
            },
            // 显示数值标签位置改为顶部
            label: {
              show: true,
              position: 'top',
              formatter: '{c}',
              fontSize: 9
            }
          }],
          // 数据缩放
          dataZoom: [{
            type: 'slider',
            xAxisIndex: 0,
            filterMode: 'weakFilter',
            height: 20,
            bottom: 0,
            start: 0,
            end: this.visibleEntities.length > 10 ? 40 : 100, // 多于10个显示前40%，否则显示全部
            handleIcon: 'path://M306.1,413c0,2.2-1.8,4-4,4h-59.8c-2.2,0-4-1.8-4-4V200.8c0-2.2,1.8-4,4-4h59.8c2.2,0,4,1.8,4,4V413z',
            handleSize: '110%'
          }]
        };
        
        this.selectionByBranchChart && this.selectionByBranchChart.setOption(option);
      },
      
      updateWealthBalanceChart() {
        if (!this.$refs.wealthBalanceChart) return;
        
        const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
        const data = [265.8, 272.3, 285.6, 298.7, 310.5, 325.8, 342.3, 356.9, 372.4, 388.1, 402.7, 415.9];
        const growthRate = [1.8, 3.5, 6.8, 10.2, 14.5, 17.8, 20.3, 24.8, 28.5, 32.1, 35.8, 39.2];
        
        // 根据用户角色调整数据
        let adjustedData = [...data];
        let adjustedGrowthRate = [...growthRate];
        
        if (this.isDivision) { // 分行用户只能看到网点数据
          // 分行用户只能看到单个网点数据，调整为原始值的12-18%左右
          const factor = 0.12 + Math.random() * 0.06;
          adjustedData = data.map(val => (val * factor).toFixed(1));
          adjustedGrowthRate = growthRate.map(val => (val * 0.85).toFixed(1));
        } else if (this.isOutlet) { // 网点用户看到客户经理数据
          // 网点用户看到的数据更小，调整为原始值的4-7%左右
          const factor = 0.04 + Math.random() * 0.03;
          adjustedData = data.map(val => (val * factor).toFixed(1));
          adjustedGrowthRate = growthRate.map(val => (val * 0.8).toFixed(1));
        }
        
        const option = {
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'cross',
              crossStyle: {
                color: '#999'
              }
            }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '20%',
            top: '10%',
            containLabel: true
          },
          legend: {
            data: ['余额(亿元)', '增长率(%)'],
            textStyle: {
              fontSize: 10
            },
            bottom: 0,
            itemWidth: 10,
            itemHeight: 10,
            padding: [5, 10]
          },
          xAxis: {
            type: 'category',
            data: months,
            axisLabel: {
              fontSize: 9,
              interval: 1,
              rotate: 45
            },
            axisPointer: {
              type: 'shadow'
            }
          },
          yAxis: [
            {
              type: 'value',
              name: '余额(亿元)',
              min: 0,
              interval: this.isOutlet ? 5 : 50,
              axisLabel: {
                formatter: '{value}',
                fontSize: 9
              }
            },
            {
              type: 'value',
              name: '增长率(%)',
              min: 0,
              max: 50,
              interval: 10,
              axisLabel: {
                formatter: '{value}%',
                fontSize: 9
              }
            }
          ],
          series: [
            {
              name: '余额(亿元)',
              type: 'bar',
              data: adjustedData,
              itemStyle: {
                color: '#9b59b6'
              }
            },
            {
              name: '增长率(%)',
              type: 'line',
              yAxisIndex: 1,
              data: adjustedGrowthRate,
              itemStyle: {
                color: '#e74c3c'
              }
            }
          ]
        };
        
        this.wealthBalanceChart && this.wealthBalanceChart.setOption(option);
      },
      
      // 更新私银理财销量分布图表
      updateWealthByBranchChart() {
        if (!this.$refs.wealthByBranchChart) return;
        
        // 使用性能因子生成有差异的数据
        const generateRandomData = () => {
          const baseValue = this.selectedWealthPeriod === 'day' ? 8 : 
                          this.selectedWealthPeriod === 'month' ? 45 : 320;
          
          // 根据用户角色筛选
          const entities = this.visibleEntities;
          
          // 选择适当的性能因子和比例
          let factorSource = null;
          let entityIdField = 'name';
          let scale = 1;
          
          if (this.isBranch) {
            factorSource = this.branchPerformanceFactors.wealthProduct;
          } else if (this.isDivision) {
            factorSource = this.outletPerformanceFactors.wealthProduct;
            entityIdField = 'id';
          } else if (this.isOutlet) {
            factorSource = this.managerPerformanceFactors.wealthProduct;
            entityIdField = 'id';
            scale = 0.3; // 网点用户看到的客户经理数据规模较小
          }
          
          return entities.map(entity => {
            const factorKey = entity[entityIdField];
            const factor = factorSource[factorKey] || 1;
            
            return {
              name: entity.name,
              value: Math.floor((Math.random() * 0.5 + 0.7) * baseValue * factor * scale)
            };
          }).sort((a, b) => b.value - a.value);
        };
        
        const data = generateRandomData();
        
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
            bottom: '20%', // 增加底部空间，用于显示X轴标签
            top: '10%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: data.map(item => item.name),
            axisLabel: {
              interval: 0,
              rotate: 45, // 旋转标签防止重叠
              fontSize: 9
            }
          },
          yAxis: {
            type: 'value',
            name: '销量(万元)',
            axisLabel: {
              fontSize: 9
            }
          },
          series: [{
            name: '销量(万元)',
            type: 'bar',
            data: data.map(item => item.value),
            itemStyle: {
              color: '#9b59b6'
            },
            // 显示数值标签位置改为顶部
            label: {
              show: true,
              position: 'top',
              formatter: '{c}',
              fontSize: 9
            }
          }],
          // 数据缩放
          dataZoom: [{
            type: 'slider',
            xAxisIndex: 0,
            filterMode: 'weakFilter',
            height: 20,
            bottom: 0,
            start: 0,
            end: this.visibleEntities.length > 10 ? 40 : 100, // 多于10个显示前40%，否则显示全部
            handleIcon: 'path://M306.1,413c0,2.2-1.8,4-4,4h-59.8c-2.2,0-4-1.8-4-4V200.8c0-2.2,1.8-4,4-4h59.8c2.2,0,4,1.8,4,4V413z',
            handleSize: '110%'
          }]
        };
        
        this.wealthByBranchChart && this.wealthByBranchChart.setOption(option);
      }
    }
  };
  </script>
  
  <style scoped>
  .key-customers-dashboard {
    padding: 20px;
    background-color: #f5f7fa;
  }
  
  .dashboard-title {
    font-size: 24px;
    color: #2c3e50;
    text-align: center;
    margin-bottom: 20px;
  }
  
  /* 角色标签样式 */
  .role-tag {
    font-size: 14px;
    color: #7f8c8d;
    margin-left: 10px;
    font-weight: normal;
  }
  
  /* 角色筛选指示器 */
  .role-indicator {
    background-color: #f8f9fa;
    border-radius: 4px;
    padding: 8px 12px;
    font-size: 13px;
    color: #666;
    margin-bottom: 15px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  
  /* 主数据行样式 - 将客户数据和降级分析放在一起 */
  .main-data-row {
    margin-bottom: 25px;
  }
  
  /* 一体化的客户统计和图表容器 */
  .stats-and-charts-container {
    display: flex;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
    padding: 20px;
  }
  
  /* 客户数据列表样式 */
  .customer-stats-section {
    flex: 0 0 270px; /* 固定宽度，不拉伸 */
    padding-right: 20px;
    border-right: 1px solid #eee;
    margin-right: 20px;
  }
  
  .customer-stats-list {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  
  .customer-stat-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #eee;
    padding-bottom: 10px;
  }
  
  .stat-label {
    font-size: 14px;
    color: #7f8c8d;
  }
  
  .stat-value {
    font-size: 18px;
    font-weight: 700; /* 更粗的字体 */
    color: #3498db;
  }
  
  /* 降级客户分析容器样式 */
  .downgrade-charts-section {
    flex: 1; /* 占据剩余空间 */
  }
  
  .downgrade-charts {
    display: flex;
    gap: 20px;
  }
  
  .downgrade-chart {
    flex: 1;
    min-width: 350px;
    position: relative;
  }
  
  /* 总数量显示 - 新样式，放在标题上方 */
  .total-count-container {
    text-align: center;
    margin-bottom: 5px;
  }
  
  .total-count {
    font-size: 20px;
    color: #e74c3c;
    font-weight: bold;
    padding: 4px 10px;
    border-radius: 4px;
  }
  
  /* 分析部分样式 */
  .analysis-section {
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
    padding: 20px;
    margin-bottom: 25px;
  }
  
  .section-title {
    font-size: 18px;
    color: #2c3e50;
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 1px solid #eee;
    display: flex;
    align-items: center;
  }
  
  .info-tooltip {
    margin-left: 10px;
    position: relative;
    cursor: help;
  }
  
  .info-tooltip i {
    color: #95a5a6;
    font-size: 16px;
  }
  
  .tooltip-text {
    visibility: hidden;
    width: 200px;
    background-color: #34495e;
    color: #fff;
    text-align: center;
    border-radius: 6px;
    padding: 5px;
    position: absolute;
    z-index: 1;
    bottom: 125%;
    left: 50%;
    margin-left: -100px;
    opacity: 0;
    transition: opacity 0.3s;
    font-size: 12px;
    font-weight: normal;
  }
  
  .info-tooltip:hover .tooltip-text {
    visibility: visible;
    opacity: 1;
  }
  
  /* 单行四图表布局 */
  .single-row-charts {
    display: flex;
    flex-wrap: nowrap;
    gap: 10px;
    width: 100%;
    overflow-x: auto; /* 在小屏幕上允许水平滚动 */
  }
  
  .chart-wrapper {
    position: relative;
  }
  
  .quarter-width {
    flex: 0 0 calc(25% - 8px);
    min-width: 250px;
  }
  
  .chart-title {
    font-size: 16px;
    color: #34495e;
    margin-bottom: 10px;
    text-align: center;
  }
  
  .small-title {
    font-size: 14px;
    margin-bottom: 5px;
  }
  
  .chart {
    height: 350px;
    width: 100%;
  }
  
  .tiny-chart {
    height: 280px;
  }
  
  /* 时间段选择器样式 */
  .period-selector {
    display: flex;
    justify-content: center;
    margin-bottom: 15px;
    flex-wrap: wrap;
  }
  
  .period-selector.mini {
    margin-bottom: 5px;
  }
  
  /* 单选按钮组样式 */
  .radio-group {
    display: flex;
    gap: 15px;
    justify-content: center;
    margin-bottom: 15px;
  }
  
  .radio-label {
    display: flex;
    align-items: center;
    cursor: pointer;
    position: relative;
    padding-left: 25px;
    margin-right: 0;
    user-select: none;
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
    border-color: #3498db;
  }
  
  /* 选中状态的样式 */
  .radio-input:checked + .radio-text {
    color: #3498db;
    font-weight: bold;
  }
  
  .radio-input:checked ~ .radio-label:before {
    border-color: #3498db;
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
    background-color: #3498db;
  }
  
  /* 按钮样式 */
  .period-btn {
    background-color: #f8f9fa;
    border: 1px solid #ddd;
    color: #333;
    padding: 6px 12px;
    border-radius: 4px;
    margin: 0 5px;
    cursor: pointer;
    transition: all 0.2s;
    font-size: 13px;
  }
  
  .period-btn.tiny {
    padding: 2px 6px;
    font-size: 11px;
    margin: 0 2px;
  }
  
  .period-btn:hover {
    background-color: #e9ecef;
  }
  
  .period-btn.active {
    background-color: #3498db;
    color: white;
    border-color: #3498db;
  }
  
  /* 响应式设计 */
  @media (max-width: 1200px) {
    .stats-and-charts-container {
      flex-direction: column;
    }
    
    .customer-stats-section {
      flex: none;
      width: 100%;
      padding-right: 0;
      border-right: none;
      margin-right: 0;
      margin-bottom: 20px;
      border-bottom: 1px solid #eee;
      padding-bottom: 20px;
    }
    
    .downgrade-charts {
      flex-direction: column;
    }
    
    .downgrade-chart {
      min-width: 100%;
    }
    
    .single-row-charts {
      overflow-x: auto;
      padding-bottom: 10px; /* 为滚动条留出空间 */
    }
    
    .quarter-width {
      flex: 0 0 300px;
    }
  }
  
  @media (max-width: 768px) {
    .quarter-width {
      flex: 0 0 300px; /* 在小屏幕上保持固定宽度，允许滚动查看 */
    }
    
    .period-btn {
      margin-bottom: 5px;
    }
    
    .tiny-chart {
      height: 250px;
    }
    
    .role-indicator {
      width: 100%;
      justify-content: center;
    }
  }
  </style>