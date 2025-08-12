<template>
  <div class="branch-comparison-container">
    <month-switcher 
      :initial-month="selectedMonth.month"
      :initial-year="selectedMonth.year"
      @month-change="handleMonthChange"
    />
    <div class="comparison-content">
      <div class="comparison-table">
        <table>
          <thead>
            <tr>
              <th class="branch-column">{{ getEntityTypeName() }}</th>
              <th>月日均600万客户增幅</th>
              <th>月日均600万客户资产增幅</th>
              <th>月日均600万客户签约覆盖率</th>
              <th>私银资管产品渗透率</th>
              <th>大额保单入托覆盖率</th>
              <th>18-65岁私银客户白金卡渗透率</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="branch-column">
                <!-- 网点视角使用固定的第一个网点 -->
                <strong v-if="isOutlet">{{ fixedOutletName }}</strong>
                <!-- 分行角色时使用下拉选择框，其他角色使用固定显示 -->
                <select v-else-if="isBranch" v-model="selectedCurrentBranch" @change="updateCurrentEntityData" class="in-table-select">
                  <option value="" disabled>请选择{{ getEntityTypeName() }}</option>
                  <option v-for="entity in entityList" :key="entity.id" :value="entity.id">{{ entity.name }}</option>
                </select>
                <strong v-else>{{ getCurrentEntityLabel() }}</strong>
              </td>
              <td>{{ formatValue(currentBranchData.indicator1) }}</td>
              <td>{{ formatValue(currentBranchData.indicator2) }}</td>
              <td>{{ formatValue(currentBranchData.indicator3) }}</td>
              <td>{{ formatValue(currentBranchData.indicator4) }}</td>
              <td>{{ formatValue(currentBranchData.indicator5) }}</td>
              <td>{{ formatValue(currentBranchData.indicator6) }}</td>
            </tr>
            <tr>
              <td class="branch-column">
                <!-- 网点视角第二行固定显示东山支行 -->
                <strong v-if="isOutlet">东山支行</strong>
                <!-- 其他视角显示下拉选择 -->
                <select v-else v-model="selectedBranch1" @change="updateChart" class="in-table-select">
                  <option value="" disabled>请选择{{ getEntityTypeName() }}</option>
                  <option v-for="entity in entityList" :key="entity.id" :value="entity.id">{{ entity.name }}</option>
                </select>
              </td>
              <td>{{ formatValue(branch1Data.indicator1) }}</td>
              <td>{{ formatValue(branch1Data.indicator2) }}</td>
              <td>{{ formatValue(branch1Data.indicator3) }}</td>
              <td>{{ formatValue(branch1Data.indicator4) }}</td>
              <td>{{ formatValue(branch1Data.indicator5) }}</td>
              <td>{{ formatValue(branch1Data.indicator6) }}</td>
            </tr>
            <tr>
              <td class="branch-select-cell branch-column">
                <!-- 所有视角第三行都允许选择 -->
                <select v-model="selectedBranch2" @change="updateChart" class="in-table-select">
                  <option value="" disabled>请选择{{ getEntityTypeName() }}</option>
                  <option v-for="entity in outletListForSelection" :key="entity.id" :value="entity.id">{{ entity.name }}</option>
                </select>
              </td>
              <td>{{ formatValue(branch2Data.indicator1) }}</td>
              <td>{{ formatValue(branch2Data.indicator2) }}</td>
              <td>{{ formatValue(branch2Data.indicator3) }}</td>
              <td>{{ formatValue(branch2Data.indicator4) }}</td>
              <td>{{ formatValue(branch2Data.indicator5) }}</td>
              <td>{{ formatValue(branch2Data.indicator6) }}</td>
            </tr>
            <tr class="average-row">
              <td class="branch-column"><strong>{{ getAverageLabel() }}</strong></td>
              <td>{{ formatValue(averageData.indicator1) }}</td>
              <td>{{ formatValue(averageData.indicator2) }}</td>
              <td>{{ formatValue(averageData.indicator3) }}</td>
              <td>{{ formatValue(averageData.indicator4) }}</td>
              <td>{{ formatValue(averageData.indicator5) }}</td>
              <td>{{ formatValue(averageData.indicator6) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
  
      <div class="radar-chart" ref="radarChart"></div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';
import { mapGetters } from 'vuex';
import MonthSwitcher from './MonthSwitcher.vue';

export default {
  name: 'BranchComparisonChart',
  components: {
    MonthSwitcher
  },
  props: {
    roleLevel: {
      type: Number,
      default: 1
    }
  },
  data() {
    return {
      entityList: [],
      selectedCurrentBranch: '', // 新增：当前实体选择（供分行角色使用）
      selectedBranch1: '',
      selectedBranch2: '',
      fixedOutletName: '东山支行营业室', // 固定显示的网点名称
      currentBranchData: {
        indicator1: 0,
        indicator2: 0,
        indicator3: 0,
        indicator4: 0,
        indicator5: 0,
        indicator6: 0
      },
      branch1Data: {
        indicator1: 0,
        indicator2: 0,
        indicator3: 0,
        indicator4: 0,
        indicator5: 0,
        indicator6: 0
      },
      branch2Data: {
        indicator1: 0,
        indicator2: 0,
        indicator3: 0,
        indicator4: 0,
        indicator5: 0,
        indicator6: 0
      },
      averageData: {
        indicator1: 0,
        indicator2: 0,
        indicator3: 0,
        indicator4: 0,
        indicator5: 0,
        indicator6: 0
      },
      chart: null,
      indicatorNames: [
        '月日均600万客户增幅',
        '月日均600万客户资产增幅',
        '月日均600万客户签约覆盖率',
        '私银资管产品渗透率',
        '大额保单入托覆盖率',
        '18-65岁私银客户白金卡渗透率'
      ],
      // 分行数据
      branchList: [],
      // 网点数据
      outletList: [],
      // 添加支行特性数据，用于生成有差异的随机数据
      entityCharacteristics: {},
      // 存储上一次的角色状态，用于检测变化
      previousRoleState: {
        isBranch: false,
        isDivision: false, 
        isOutlet: false
      },
      selectedMonth: {
        year: new Date().getFullYear(),
        month: new Date().getMonth(),
        formatted: '',
        value: ''
      },
      entityList: [],
      dataInitialized: false // 用于跟踪数据是否已初始化
    };
  },
  computed: {
    ...mapGetters('user', [
      'isBranch',
      'isDivision',
      'isOutlet'
    ]),
    
    // 根据角色提供不同的选择列表
    outletListForSelection() {
      if (this.isOutlet) {
        // 网点视角显示网点列表
        return this.outletList;
      } else {
        // 其他视角显示原始列表
        return this.entityList;
      }
    }
  },
  mounted() {
    // 初始化角色状态
    this.previousRoleState = {
      isBranch: this.isBranch,
      isDivision: this.isDivision,
      isOutlet: this.isOutlet
    };
    
    // 确保先初始化数据然后才初始化图表
    this.initData();
    
    // 添加窗口大小变化监听器，以确保图表自适应
    window.addEventListener('resize', this.handleResize);
  },
  methods: {
    // 初始化所有数据
    async initData() {
      console.log('初始化数据，当前角色:', this.currentRoleName);
      
      // 确保先获取所有的列表数据
      await this.fetchBranchList(); // 先获取所有分行列表
      await this.fetchOutletList(); // 再获取所有网点列表
      
      // 然后根据当前角色更新实体列表
      await this.updateEntityList();
      
      // 获取其他基础数据
      await this.fetchAverageData();
      await this.fetchCurrentEntityData();
      
      // 设置数据初始化标志
      this.dataInitialized = true;
      
      // 最后初始化图表
      this.$nextTick(() => {
        this.initChart();
      });
    },
    
    // 更新实体列表（根据当前角色）
    async updateEntityList() {
      try {
        if (this.isBranch) {
          // 分行用户看支行列表
          this.entityList = [...this.branchList];
        } else if (this.isDivision) {
          // 支行用户也应该看分行列表，而不是网点列表
          this.entityList = [...this.branchList]; // 修改这里，从outletList改为branchList
        } else if (this.isOutlet) {
          // 网点用户也可以看网点列表用于选择
          this.entityList = [...this.outletList];
        }
        
        // 初始化实体特性数据，用于生成有差异的随机数据
        this.initEntityCharacteristics();
        
        // 设置默认选择
        this.setupDefaultSelections();
      } catch (error) {
        console.error('更新实体列表失败:', error);
      }
    },
    handleMonthChange(monthData) {
      this.selectedMonth = monthData;
      // Refresh your data based on the new month
      this.refreshData();
      
      // Optional: You can also emit this to parent components if needed
      this.$emit('month-change', monthData);
    },
    refreshDataForMonth() {
      // Generate new random data for the selected month
      this.fetchCurrentEntityData();
      this.fetchEntity1Data();
      this.fetchEntity2Data();
      this.fetchAverageData();
      
      // Update chart with the new data
      this.updateChart();
    },
    
    // When fetching data, now consider the selected month as a seed for randomization
    async fetchCurrentEntityData() {
      try {
        // Generate month-specific random data
        if (this.isOutlet) return;
        
        // If it's a branch role and a branch is selected, use branch-specific data
        if (this.isBranch && this.selectedCurrentBranch) {
          this.updateCurrentEntityData();
          return;
        }
        
        // Use the month and year as part of the random seed
        const monthSeed = this.selectedMonth.month + 1;
        const yearSeed = this.selectedMonth.year % 100; // Last two digits of year
        const randomSeed = (yearSeed * 12 + monthSeed) / 100;
        
        // Base values with slight monthly variations
        let baseValues = {
          indicator1: 8.5 + Math.sin(randomSeed * Math.PI * 2) * 0.8,
          indicator2: 12.3 + Math.cos(randomSeed * Math.PI * 2) * 1.2,
          indicator3: 75.6 + Math.sin(randomSeed * Math.PI) * 3.0,
          indicator4: 45.8 + Math.cos(randomSeed * Math.PI) * 2.5,
          indicator5: 62.1 + Math.sin(randomSeed * Math.PI * 3) * 2.8,
          indicator6: 38.9 + Math.cos(randomSeed * Math.PI * 3) * 2.2
        };
        
        // For division role, adjust values slightly lower
        if (this.isDivision) {
          Object.keys(baseValues).forEach(key => {
            baseValues[key] *= 0.9;
          });
        }
        
        this.currentBranchData = {...baseValues};
        
        this.updateChart();
      } catch (error) {
        console.error('获取当前实体数据失败:', error);
      }
    },
    
    // Update other data fetching methods to use month-specific randomization
    async fetchEntity1Data() {
      // Network view skip
      if (this.isOutlet) return;
      if (!this.selectedBranch1) return;
      
      try {
        // Use the month as part of the random seed for entity-specific data
        const monthSeed = this.selectedMonth.month + 1;
        const yearSeed = this.selectedMonth.year % 100;
        const entitySeed = parseInt(this.selectedBranch1.replace(/\D/g, '') || '1');
        const randomSeed = (yearSeed * 12 + monthSeed + entitySeed) / 100;
        
        // Get entity characteristics
        const entityFactor = this.entityCharacteristics[this.selectedBranch1] || {
          indicator1: 1, indicator2: 1, indicator3: 1,
          indicator4: 1, indicator5: 1, indicator6: 1
        };
        
        // Base range with monthly variations
        let baseRange = { 
          min: 7.2 + Math.sin(randomSeed * Math.PI * 2) * 0.5, 
          max: 3.0 + Math.cos(randomSeed * Math.PI) * 0.3
        };
        
        if (this.isDivision) {
          baseRange = { 
            min: 6.5 + Math.sin(randomSeed * Math.PI * 2) * 0.4, 
            max: 2.7 + Math.cos(randomSeed * Math.PI) * 0.25
          };
        }
        
        this.branch1Data = {
          indicator1: (baseRange.min + Math.random() * baseRange.max) * entityFactor.indicator1,
          indicator2: ((baseRange.min + 3.6) + Math.random() * baseRange.max) * entityFactor.indicator2,
          indicator3: ((baseRange.min + 61.3) + Math.random() * 8) * entityFactor.indicator3,
          indicator4: ((baseRange.min + 35.1) + Math.random() * 8) * entityFactor.indicator4,
          indicator5: ((baseRange.min + 51.5) + Math.random() * 8) * entityFactor.indicator5,
          indicator6: ((baseRange.min + 28.0) + Math.random() * 8) * entityFactor.indicator6
        };
      } catch (error) {
        console.error('获取实体1数据失败:', error);
      }
    },
    
    async fetchEntity2Data() {
      if (!this.selectedBranch2) return;
      
      try {
        // Use the month as part of the random seed for entity-specific data
        const monthSeed = this.selectedMonth.month + 1;
        const yearSeed = this.selectedMonth.year % 100;
        const entitySeed = parseInt(this.selectedBranch2.replace(/\D/g, '') || '2');
        const randomSeed = (yearSeed * 12 + monthSeed + entitySeed) / 100;
        
        // Get entity characteristics
        const entityFactor = this.entityCharacteristics[this.selectedBranch2] || {
          indicator1: 1, indicator2: 1, indicator3: 1,
          indicator4: 1, indicator5: 1, indicator6: 1
        };
        
        // Base range with monthly variations
        let baseRange = { 
          min: 6.8 + Math.sin(randomSeed * Math.PI * 2.5) * 0.6, 
          max: 3.0 + Math.cos(randomSeed * Math.PI * 1.5) * 0.35
        };
        
        if (this.isDivision) {
          baseRange = { 
            min: 6.1 + Math.sin(randomSeed * Math.PI * 2.5) * 0.5, 
            max: 2.7 + Math.cos(randomSeed * Math.PI * 1.5) * 0.3
          };
        }
        
        this.branch2Data = {
          indicator1: (baseRange.min + Math.random() * baseRange.max) * entityFactor.indicator1,
          indicator2: ((baseRange.min + 4.7) + Math.random() * baseRange.max) * entityFactor.indicator2,
          indicator3: ((baseRange.min + 65.3) + Math.random() * 8) * entityFactor.indicator3,
          indicator4: ((baseRange.min + 42.1) + Math.random() * 8) * entityFactor.indicator4,
          indicator5: ((baseRange.min + 53.5) + Math.random() * 8) * entityFactor.indicator5,
          indicator6: ((baseRange.min + 33.7) + Math.random() * 8) * entityFactor.indicator6
        };
      } catch (error) {
        console.error('获取实体2数据失败:', error);
      }
    },
    
    async fetchAverageData() {
      try {
        // Use the month as part of the random seed for average data
        const monthSeed = this.selectedMonth.month + 1;
        const yearSeed = this.selectedMonth.year % 100;
        const randomSeed = (yearSeed * 12 + monthSeed) / 100;
        
        // Base values with slight monthly variations
        let baseValues = {
          indicator1: 7.5 + Math.sin(randomSeed * Math.PI) * 0.4,
          indicator2: 11.2 + Math.cos(randomSeed * Math.PI) * 0.6,
          indicator3: 70.5 + Math.sin(randomSeed * Math.PI * 2) * 1.8,
          indicator4: 46.2 + Math.cos(randomSeed * Math.PI * 2) * 1.5,
          indicator5: 59.8 + Math.sin(randomSeed * Math.PI * 1.5) * 1.7,
          indicator6: 37.5 + Math.cos(randomSeed * Math.PI * 1.5) * 1.3
        };
        
        // For division role, adjust average values slightly lower
        if (this.isDivision) {
          Object.keys(baseValues).forEach(key => {
            baseValues[key] *= 0.9;
          });
        }
        
        this.averageData = {...baseValues};
      } catch (error) {
        console.error('获取平均数据失败:', error);
      }
    },
    
    // Update the current entity data method for branch role
    updateCurrentEntityData() {
      if (!this.selectedCurrentBranch) return;
      
      try {
        // Use the month as part of the random seed
        const monthSeed = this.selectedMonth.month + 1;
        const yearSeed = this.selectedMonth.year % 100;
        const entitySeed = parseInt(this.selectedCurrentBranch.replace(/\D/g, '') || '0');
        const randomSeed = (yearSeed * 12 + monthSeed + entitySeed) / 100;
        
        // Get entity characteristics
        const entityFactor = this.entityCharacteristics[this.selectedCurrentBranch] || {
          indicator1: 1, indicator2: 1, indicator3: 1,
          indicator4: 1, indicator5: 1, indicator6: 1
        };
        
        // Base range with monthly variations
        let baseRange = { 
          min: 7.5 + Math.sin(randomSeed * Math.PI * 3) * 0.7, 
          max: 3.5 + Math.cos(randomSeed * Math.PI * 3) * 0.4
        };
        
        this.currentBranchData = {
          indicator1: (baseRange.min + Math.random() * baseRange.max) * entityFactor.indicator1,
          indicator2: ((baseRange.min + 4.0) + Math.random() * baseRange.max) * entityFactor.indicator2,
          indicator3: ((baseRange.min + 65.0) + Math.random() * 8) * entityFactor.indicator3,
          indicator4: ((baseRange.min + 38.0) + Math.random() * 8) * entityFactor.indicator4,
          indicator5: ((baseRange.min + 53.0) + Math.random() * 8) * entityFactor.indicator5,
          indicator6: ((baseRange.min + 31.0) + Math.random() * 8) * entityFactor.indicator6
        };
        
        this.updateChart();
      } catch (error) {
        console.error('更新当前实体数据失败:', error);
      }
    },

    // 设置默认选择
    setupDefaultSelections() {
      // 根据角色设置不同的默认选择
      if (this.isBranch && this.entityList.length > 0) {
        // 分行角色 - 选择第一个支行作为当前实体
        this.selectedCurrentBranch = this.entityList[0].id;
        
        // 选择第二和第三个支行作为比较对象
        if (this.entityList.length > 1) {
          this.selectedBranch1 = this.entityList[1].id;
        }
        if (this.entityList.length > 2) {
          this.selectedBranch2 = this.entityList[2].id;
        }
        
        // 获取数据
        this.updateCurrentEntityData();
        this.fetchEntity1Data();
        this.fetchEntity2Data();
      } else if (this.isDivision && this.entityList.length > 0) {
        // 支行角色 - 现在entityList是分行列表，选择前两个分行作为比较对象
        if (this.entityList.length > 0) {
          this.selectedBranch1 = this.entityList[0].id;
        }
        if (this.entityList.length > 1) {
          this.selectedBranch2 = this.entityList[1].id;
        }
        
        // 获取数据
        this.fetchCurrentEntityData();
        this.fetchEntity1Data();
        this.fetchEntity2Data();
      } else if (this.isOutlet && this.outletList.length > 0) {
        // 网点视角 - 设置第三行的默认选择为第二个网点
        if (this.outletList.length > 1) {
          this.selectedBranch2 = this.outletList[1].id;
        } else if (this.outletList.length === 1) {
          this.selectedBranch2 = this.outletList[0].id;
        }
        
        // 为网点视角设置特殊数据
        this.setupOutletViewData();
      }
    },
    
    // 为网点视角设置特殊数据
    setupOutletViewData() {
      // Use the month as part of the random seed
      const monthSeed = this.selectedMonth.month + 1;
      const yearSeed = this.selectedMonth.year % 100;
      const randomSeed = (yearSeed * 12 + monthSeed) / 100;
      
      // Generate fixed outlet data with monthly variations
      const outletFactor = 0.95 + Math.sin(randomSeed * Math.PI) * 0.05;
      this.currentBranchData = this.generateRandomDataForMonth(outletFactor, randomSeed);
      
      // Generate East Mountain branch data with monthly variations
      const branchFactor = 1.1 + Math.cos(randomSeed * Math.PI) * 0.07;
      this.branch1Data = this.generateRandomDataForMonth(branchFactor, randomSeed + 0.1);
      
      // 获取选择的网点数据（第三行）
      this.fetchEntity2Data();
    },
     // Helper method to generate random data with month seed
     generateRandomDataForMonth(factor = 1.0, seed = 0) {
      // Use deterministic random based on seed
      const randomValue = (base, range, seedOffset = 0) => {
        return base + range * Math.abs(Math.sin(Math.PI * (seed + seedOffset)));
      };
      
      const baseValues = {
        indicator1: randomValue(7.5, 3, 0.1) * factor,
        indicator2: randomValue(11.5, 3, 0.2) * factor,
        indicator3: randomValue(70, 8, 0.3) * factor,
        indicator4: randomValue(43, 6, 0.4) * factor,
        indicator5: randomValue(58, 7, 0.5) * factor,
        indicator6: randomValue(35, 6, 0.6) * factor
      };
      
      return {...baseValues};
    },

    // 提供给父组件调用的刷新方法
    refreshData() {
      console.log('BranchComparisonChart: 刷新数据');
      
      // Check if roles changed
      const roleChanged = 
        this.previousRoleState.isBranch !== this.isBranch ||
        this.previousRoleState.isDivision !== this.isDivision ||
        this.previousRoleState.isOutlet !== this.isOutlet;
      
      // Update role state
      this.previousRoleState = {
        isBranch: this.isBranch,
        isDivision: this.isDivision,
        isOutlet: this.isOutlet
      };
      
      if (roleChanged) {
        console.log('角色已变化，重新初始化数据');
        
        // Clear old data
        this.entityList = [];
        this.selectedCurrentBranch = '';
        this.selectedBranch1 = '';
        this.selectedBranch2 = '';
        this.entityCharacteristics = {};
        this.dataInitialized = false;
        
        // Dispose old chart
        if (this.chart) {
          this.chart.dispose();
          this.chart = null;
        }
        
        // Re-initialize all data
        this.$nextTick(() => {
          this.initData();
        });
      } else {
        // Just refresh data for the current month
        this.refreshDataForMonth();
      }
    },
    initEntityCharacteristics() {
      // Get month seed
      const monthSeed = this.selectedMonth.month + 1;
      const yearSeed = this.selectedMonth.year % 100;
      const baseSeed = (yearSeed * 12 + monthSeed) / 100;
      
      // For each entity, set characteristics
      [...this.branchList, ...this.outletList].forEach((entity, index) => {
        // Use entity ID and month for consistent random generation
        const entitySeed = parseInt(entity.id.replace(/\D/g, '') || index);
        const randomSeed = baseSeed + (entitySeed / 100);
        
        this.entityCharacteristics[entity.id] = {
          indicator1: 0.7 + Math.abs(Math.sin(randomSeed * Math.PI * 2)) * 0.6,
          indicator2: 0.7 + Math.abs(Math.cos(randomSeed * Math.PI * 2)) * 0.6,
          indicator3: 0.7 + Math.abs(Math.sin(randomSeed * Math.PI * 3)) * 0.6,
          indicator4: 0.7 + Math.abs(Math.cos(randomSeed * Math.PI * 3)) * 0.6,
          indicator5: 0.7 + Math.abs(Math.sin(randomSeed * Math.PI * 4)) * 0.6,
          indicator6: 0.7 + Math.abs(Math.cos(randomSeed * Math.PI * 4)) * 0.6
        };
      });
      
      // Select top performers - use month seed for selection
      const allEntities = [...this.branchList, ...this.outletList];
      if (allEntities.length > 0) {
        const topCount = Math.max(1, Math.floor(allEntities.length * 0.2));
        
        // Use month to shuffle differently
        const shuffled = allEntities.slice()
          .sort((a, b) => {
            const seedA = (baseSeed + parseInt(a.id.replace(/\D/g, '') || '0'));
            const seedB = (baseSeed + parseInt(b.id.replace(/\D/g, '') || '0'));
            return Math.sin(seedA) - Math.sin(seedB);
          });
        
        const topPerformingIds = shuffled.slice(0, topCount).map(entity => entity.id);
        
        topPerformingIds.forEach(entityId => {
          for (let i = 1; i <= 6; i++) {
            // Use month to determine which indicators to boost
            const indicatorSeed = baseSeed + (i / 10);
            if (Math.sin(indicatorSeed * Math.PI) > 0) {
              this.entityCharacteristics[entityId][`indicator${i}`] += 0.3;
            }
          }
        });
      }
    },
    
    handleResize() {
      if (this.chart) {
        this.chart.resize();
      }
    },
    
    // 根据当前角色获取实体类型名称
    getEntityTypeName() {
      if (this.isBranch) return '支行';
      if (this.isDivision) return '支行';
      if (this.isOutlet) return '网点';
      return '机构';
    },
    
    // 获取当前实体标签文本
    getCurrentEntityLabel() {
      if (this.isBranch) {
        // 如果是分行角色并且已选择支行，返回选择的支行名称
        if (this.selectedCurrentBranch) {
          return this.getEntityName(this.selectedCurrentBranch);
        }
        return '选择支行';
      }
      if (this.isDivision) return '东山支行';
      if (this.isOutlet) return this.fixedOutletName;
      return '本机构';
    },
    
    // 获取平均值标签
    getAverageLabel() {
      if (this.isBranch) return '分行平均';
      if (this.isDivision) return '分行平均';
      if (this.isOutlet) return '支行平均';
      return '平均值';
    },
    
    async fetchBranchList() {
      // 更新为广州地区分行列表
      const branchNames = [
        '一', '二', '东山', '德政', '同福', '琶州数字', '云山', '荔湾', '西华', 
        '北京', '大德', '流花', '环城', '天河', '芳村', '开发区', '三', '高新', 
        '花城', '东城', '粤秀', '五羊', '南方', '天平架', '海印', '花都', '从化', 
        '番禺', '南沙', '华南', '增城', '新塘'
      ];
      
      this.branchList = branchNames.map((name, index) => {
        return { id: 'branch_' + (index + 1), name: name + '支行' };
      });
    },
    
    async fetchOutletList() {
      // 模拟东山分行下的网点列表
      const outletNames = [
        '东山支行营业室', '东山庙前直街支行', '东山农林下路支行', 
        '东山署前路支行', '东山龟岗大道支行', '东山五羊新城支行',
        '东山中山二路支行', '东山达道路支行', '东山共和西路支行',
        '东山寺右南路支行', '东山新河浦支行'
      ];
      
      this.outletList = outletNames.map((name, index) => {
        return { id: 'outlet_' + (index + 1), name };
      });
      
      // 设置固定的网点名称为第一个网点
      if (this.outletList.length > 0) {
        this.fixedOutletName = this.outletList[0].name;
      }
    },
    
    // 生成随机数据的辅助方法
    generateRandomData(factor = 1.0) {
      const baseValues = {
        indicator1: (7.5 + Math.random() * 3) * factor,
        indicator2: (11.5 + Math.random() * 3) * factor,
        indicator3: (70 + Math.random() * 8) * factor,
        indicator4: (43 + Math.random() * 6) * factor,
        indicator5: (58 + Math.random() * 7) * factor,
        indicator6: (35 + Math.random() * 6) * factor
      };
      
      return {...baseValues};
    },
    
    // 初始化实体特性数据，用于生成更真实的随机数据
    initEntityCharacteristics() {
      // 为每个实体设置特性因子，使不同实体在不同指标上有明显差异
      [...this.branchList, ...this.outletList].forEach(entity => {
        this.entityCharacteristics[entity.id] = {
          indicator1: 0.7 + Math.random() * 0.6, // 月日均600万客户增幅因子
          indicator2: 0.7 + Math.random() * 0.6, // 月日均600万客户资产增幅因子
          indicator3: 0.7 + Math.random() * 0.6, // 月日均600万客户签约覆盖率因子
          indicator4: 0.7 + Math.random() * 0.6, // 私银资管产品渗透率因子
          indicator5: 0.7 + Math.random() * 0.6, // 大额保单入托覆盖率因子
          indicator6: 0.7 + Math.random() * 0.6  // 18-65岁私银客户白金卡渗透率因子
        };
      });
      
      // 为一些特定实体设置更高的特性因子，模拟业绩突出的实体
      const allEntities = [...this.branchList, ...this.outletList];
      if (allEntities.length > 0) {
        // 选择约20%的实体提高表现
        const topCount = Math.max(1, Math.floor(allEntities.length * 0.2));
        const topPerformingIds = allEntities
          .slice(0, allEntities.length)
          .sort(() => 0.5 - Math.random()) // 随机打乱
          .slice(0, topCount) // 取前topCount个
          .map(entity => entity.id);
          
        topPerformingIds.forEach(entityId => {
          for (let i = 1; i <= 6; i++) {
            // 随机提高1-3个指标的因子
            if (Math.random() > 0.5) {
              this.entityCharacteristics[entityId][`indicator${i}`] += 0.3;
            }
          }
        });
      }
    },
    
    async fetchCurrentEntityData() {
      try {
        // 如果是网点视角，数据已在 setupOutletViewData 中设置
        if (this.isOutlet) return;
        
        // 如果是分行角色且已选择了当前支行，则使用该支行的数据
        if (this.isBranch && this.selectedCurrentBranch) {
          this.updateCurrentEntityData();
          return;
        }
        
        // 否则使用默认数据
        // 根据当前角色调整基准值
        let baseValues = {
          indicator1: 8.5,
          indicator2: 12.3,
          indicator3: 75.6,
          indicator4: 45.8,
          indicator5: 62.1,
          indicator6: 38.9
        };
        
        // 为不同角色调整基准值，体现层级差异
        if (this.isDivision) {
          // 分行数据略小于支行
          Object.keys(baseValues).forEach(key => {
            baseValues[key] *= 0.9;
          });
        }
        
        this.currentBranchData = {...baseValues};
        
        this.updateChart();
      } catch (error) {
        console.error('获取当前实体数据失败:', error);
      }
    },
    
    // 更新当前选择的实体数据（分行角色使用）
    updateCurrentEntityData() {
      if (!this.selectedCurrentBranch) return;
      
      try {
        // 基于实体特性生成随机数据
        const entityFactor = this.entityCharacteristics[this.selectedCurrentBranch] || {
          indicator1: 1, indicator2: 1, indicator3: 1,
          indicator4: 1, indicator5: 1, indicator6: 1
        };
        
        // 使用与其他实体相同的随机数据生成逻辑
        let baseRange = { min: 7.5, max: 3.5 }; // 支行默认
        
        this.currentBranchData = {
          indicator1: (baseRange.min + Math.random() * baseRange.max) * entityFactor.indicator1,
          indicator2: ((baseRange.min + 4.0) + Math.random() * baseRange.max) * entityFactor.indicator2,
          indicator3: ((baseRange.min + 65.0) + Math.random() * 8) * entityFactor.indicator3,
          indicator4: ((baseRange.min + 38.0) + Math.random() * 8) * entityFactor.indicator4,
          indicator5: ((baseRange.min + 53.0) + Math.random() * 8) * entityFactor.indicator5,
          indicator6: ((baseRange.min + 31.0) + Math.random() * 8) * entityFactor.indicator6
        };
        
        this.updateChart();
      } catch (error) {
        console.error('更新当前实体数据失败:', error);
      }
    },
    
    async fetchEntityData() {
      await this.fetchEntity1Data();
      await this.fetchEntity2Data();
      this.updateChart();
    },
    
    async fetchEntity1Data() {
      // 网点视角下，第二行是固定的东山支行数据，不需要通过选择获取
      if (this.isOutlet) return;
      
      if (!this.selectedBranch1) return;
      
      try {
        // 基于实体特性生成随机数据
        const entityFactor = this.entityCharacteristics[this.selectedBranch1] || {
          indicator1: 1, indicator2: 1, indicator3: 1,
          indicator4: 1, indicator5: 1, indicator6: 1
        };
        
        // 根据当前角色调整基准值
        let baseRange = { min: 7.2, max: 3.0 }; // 支行默认
        
        if (this.isDivision) {
          baseRange = { min: 6.5, max: 2.7 }; // 分行稍小
        }
        
        this.branch1Data = {
          indicator1: (baseRange.min + Math.random() * baseRange.max) * entityFactor.indicator1,
          indicator2: ((baseRange.min + 3.6) + Math.random() * baseRange.max) * entityFactor.indicator2,
          indicator3: ((baseRange.min + 61.3) + Math.random() * 8) * entityFactor.indicator3,
          indicator4: ((baseRange.min + 35.1) + Math.random() * 8) * entityFactor.indicator4,
          indicator5: ((baseRange.min + 51.5) + Math.random() * 8) * entityFactor.indicator5,
          indicator6: ((baseRange.min + 28.0) + Math.random() * 8) * entityFactor.indicator6
        };
      } catch (error) {
        console.error('获取实体1数据失败:', error);
      }
    },
    
    async fetchEntity2Data() {
      if (!this.selectedBranch2) return;
      
      try {
        // 基于实体特性生成随机数据
        const entityFactor = this.entityCharacteristics[this.selectedBranch2] || {
          indicator1: 1, indicator2: 1, indicator3: 1,
          indicator4: 1, indicator5: 1, indicator6: 1
        };
        
        // 根据当前角色调整基准值
        let baseRange = { min: 6.8, max: 3.0 }; // 支行默认
        
        if (this.isDivision) {
          baseRange = { min: 6.1, max: 2.7 }; // 分行稍小
        }
        
        this.branch2Data = {
          indicator1: (baseRange.min + Math.random() * baseRange.max) * entityFactor.indicator1,
          indicator2: ((baseRange.min + 4.7) + Math.random() * baseRange.max) * entityFactor.indicator2,
          indicator3: ((baseRange.min + 65.3) + Math.random() * 8) * entityFactor.indicator3,
          indicator4: ((baseRange.min + 42.1) + Math.random() * 8) * entityFactor.indicator4,
          indicator5: ((baseRange.min + 53.5) + Math.random() * 8) * entityFactor.indicator5,
          indicator6: ((baseRange.min + 33.7) + Math.random() * 8) * entityFactor.indicator6
        };
      } catch (error) {
        console.error('获取实体2数据失败:', error);
      }
    },
    
    async fetchAverageData() {
      try {
        // 根据当前角色调整平均值
        let baseValues = {
          indicator1: 7.5,
          indicator2: 11.2,
          indicator3: 70.5,
          indicator4: 46.2,
          indicator5: 59.8,
          indicator6: 37.5
        };
        
        // 为不同角色调整基准值，体现层级差异
        if (this.isDivision) {
          // 分行平均数据略小于支行
          Object.keys(baseValues).forEach(key => {
            baseValues[key] *= 0.9;
          });
        }
        
        this.averageData = {...baseValues};
      } catch (error) {
        console.error('获取平均数据失败:', error);
      }
    },
    
    initChart() {
      if (this.$refs.radarChart) {
        this.chart = echarts.init(this.$refs.radarChart);
        this.updateChart();
      }
    },
    
    updateChart() {
      if (!this.chart) return;
      
      const option = this.getChartOption();
      this.chart.setOption(option);
      
      // 添加延迟调整大小的代码
      setTimeout(() => {
        if (this.chart) this.chart.resize();
      }, 100);
    },
    
    getEntityName(entityId) {
      // 首先在entityList中查找
      const entity = this.entityList.find(e => e.id === entityId);
      if (entity) return entity.name;
      
      // 如果没找到，则在outletList中查找
      const outlet = this.outletList.find(e => e.id === entityId);
      return outlet ? outlet.name : '未选择';
    },
    
    formatValue(value) {
      // 根据不同指标可能需要不同的格式化方式
      // 这里简单地保留一位小数并添加百分号
      return value ? value.toFixed(1) + '%' : '-';
    },
    
    getChartOption() {
      // 确定图例数据
      let legendData = [];
      if (this.isOutlet) {
        legendData = [
          this.fixedOutletName,
          '东山支行',
          this.getEntityName(this.selectedBranch2),
          this.getAverageLabel()
        ];
      } else {
        legendData = [
          this.getCurrentEntityLabel(),
          this.getEntityName(this.selectedBranch1),
          this.getEntityName(this.selectedBranch2),
          this.getAverageLabel()
        ];
      }
      
      return {
        title: {
          textStyle: {
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        tooltip: {
          trigger: 'item'
        },
        legend: {
          data: legendData,
          orient: 'horizontal',
          bottom: 10,
          left: 'center',
          itemWidth: 15,
          itemHeight: 10,
          textStyle: {
            fontSize: 12
          },
          itemGap: 20 // 增加图例项间距
        },
        radar: {
          radius: '50%',  // 进一步缩小雷达图尺寸，给标签留出更多空间
          center: ['50%', '45%'],  // 上移中心位置，给底部图例留出空间
          // 为指标名称添加样式
          axisName: {
            color: '#333',
            fontSize: 12,  // 减小字体大小，防止重叠
            padding: [3, 5],  // 内边距，避免文字挤在一起
            formatter: function(value) {
              // 确保文字能完全显示，每3个字符换行，使标签更紧凑
              if (value.length > 3) {
                return value.match(/.{1,3}/g).join('\n');
              }
              return value;
            }
          },
          // 增加指标间角度，确保文字不重叠
          splitNumber: 5,
          shape: 'polygon',
          // 指标设置 - 所有指标都应用相同样式
          indicator: this.indicatorNames.map((name, index) => {
            // 计算最大值，为所有数据中该指标的最大值的1.2倍
            const values = [
              this.currentBranchData[`indicator${index+1}`],
              this.branch1Data[`indicator${index+1}`],
              this.branch2Data[`indicator${index+1}`],
              this.averageData[`indicator${index+1}`]
            ];
            const max = Math.max(...values) * 1.2;
            
            // 为所有指标设置相同的特殊样式
            return {
              name,
              max,
              nameTextStyle: {
                fontSize: 10,  // 减小字体
                fontWeight: 'bold',  // 加粗
                padding: [5, 8],  // 内边距
                borderRadius: 3,  // 圆角边框
                lineHeight: 12,  // 行高
                width: 100, // 增加固定宽度
                overflow: 'break', // 文字超出时换行
                align: 'center', // 文字居中
                backgroundColor: 'rgba(255, 255, 255, 0)', // 加强背景不透明度
                shadowColor: 'rgba(0, 0, 0, 0.2)',  // 阴影
                shadowBlur: 3,  // 阴影模糊度
                distance: 25 // 显著增加标签与雷达图的距离
              }
            };
          }),
          splitArea: {
            areaStyle: {
              color: ['rgba(255, 255, 255, 0.8)']
            }
          }
        },
        series: [
          {
            type: 'radar',
            data: [
              {
                value: [
                  this.currentBranchData.indicator1,
                  this.currentBranchData.indicator2,
                  this.currentBranchData.indicator3,
                  this.currentBranchData.indicator4,
                  this.currentBranchData.indicator5,
                  this.currentBranchData.indicator6
                ],
                name: this.isOutlet ? this.fixedOutletName : this.getCurrentEntityLabel(),
                // 移除区域填充
                areaStyle: {
                  opacity: 0
                },
                // 蓝色粗虚线
                lineStyle: {
                  width: 4,
                  type: 'dashed',
                  color: '#0066CC'
                },
                itemStyle: {
                  color: '#0066CC'
                }
              },
              {
                value: [
                  this.branch1Data.indicator1,
                  this.branch1Data.indicator2,
                  this.branch1Data.indicator3,
                  this.branch1Data.indicator4,
                  this.branch1Data.indicator5,
                  this.branch1Data.indicator6
                ],
                name: this.isOutlet ? '东山支行' : this.getEntityName(this.selectedBranch1),
                // 移除区域填充
                areaStyle: {
                  opacity: 0
                },
                // 绿色点划线
                lineStyle: {
                  width: 3,
                  type: 'dotted',
                  color: '#009966'
                },
                itemStyle: {
                  color: '#009966'
                }
              },
              {
                value: [
                  this.branch2Data.indicator1,
                  this.branch2Data.indicator2,
                  this.branch2Data.indicator3,
                  this.branch2Data.indicator4,
                  this.branch2Data.indicator5,
                  this.branch2Data.indicator6
                ],
                name: this.getEntityName(this.selectedBranch2),
                // 移除区域填充
                areaStyle: {
                  opacity: 0
                },
                // 橙色虚线
                lineStyle: {
                  width: 3,
                  type: 'dashed',
                  color: '#FF9900'
                },
                itemStyle: {
                  color: '#FF9900'
                }
              },
              {
                value: [
                  this.averageData.indicator1,
                  this.averageData.indicator2,
                  this.averageData.indicator3,
                  this.averageData.indicator4,
                  this.averageData.indicator5,
                  this.averageData.indicator6
                ],
                name: this.getAverageLabel(),
                // 移除区域填充
                areaStyle: {
                  opacity: 0
                },
                // 红色实线
                lineStyle: {
                  width: 3,
                  type: 'solid',
                  color: '#CC0000'
                },
                itemStyle: {
                  color: '#CC0000'
                }
              }
            ]
          }
        ]
      };
    }
  },
  beforeDestroy() {
    // 移除窗口大小变化的监听
    window.removeEventListener('resize', this.handleResize);
    
    if (this.chart) {
      this.chart.dispose();
      this.chart = null;
    }
  },
  watch: {
    selectedCurrentBranch() {
      this.updateCurrentEntityData();
      this.updateChart();
    },
    selectedBranch1() {
      this.fetchEntity1Data();
      this.updateChart();
    },
    selectedBranch2() {
      this.fetchEntity2Data();
      this.updateChart();
    },
    // 监听角色变化
    isBranch(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.refreshData();
      }
    },
    isDivision(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.refreshData();
      }
    },
    isOutlet(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.refreshData();
      }
    }
  }
}
</script>

<style scoped>
.branch-comparison-container {
  width: 100%;
  padding: 20px;
  box-sizing: border-box;
}

.comparison-content {
  display: flex;
  gap: 20px;
  flex-wrap: nowrap; /* 确保不换行 */
  overflow-x: auto; /* 允许在小屏幕上水平滚动 */
}

.comparison-table {
  width: 65%; /* 固定表格宽度比例 */
  min-width: 500px;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 20px;
  line-height: 1.5; /* 增加表格整体行高 */
}

th, td {
  border: 1px solid #ddd;
  padding: 14px 10px; /* 增加垂直方向的padding，拉长行间距 */
  text-align: center;
  vertical-align: middle; /* 确保内容垂直居中 */
}

/* 新增：控制第一列宽度 */
.branch-column {
  width: 150px; /* 显著增加第一列宽度，确保内容完全显示 */
  max-width: 150px;
  white-space: normal; /* 允许文本换行 */
  word-break: break-word; /* 确保长词可以断开 */
  overflow: visible; /* 允许内容溢出 */
  line-height: 1.4; /* 增加行间距 */
}

th {
  background-color: #f2f2f2;
  font-weight: bold;
  padding: 16px 10px; /* 表头行高更大 */
}

.average-row {
  background-color: #f9f9f9;
}

.radar-chart {
  width: 35%; /* 固定雷达图宽度比例 */
  min-width: 420px;
  height: 520px; /* 显著增加高度，为标签留出更多空间 */
  margin-left: 10px; /* 增加左侧边距，进一步与表格分离 */
}

/* 修改表格内下拉选择器样式 */
.branch-select-cell {
  position: relative;
  min-width: 150px; /* 调整与branch-column相匹配 */
}

.in-table-select {
  width: 100%;
  padding: 10px; /* 增加选择框内边距 */
  border-radius: 4px;
  border: 1px solid #ddd;
  background-color: #f9f9f9;
  font-size: 14px;
  cursor: pointer;
  text-overflow: clip; /* 修改为clip允许内容溢出 */
  overflow: visible; /* 允许内容溢出显示 */
  line-height: 1.4; /* 增加行高 */
  appearance: none; /* 使用自定义样式 */
  -webkit-appearance: none;
  -moz-appearance: none;
  background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="12" height="6"><path d="M0,0 L12,0 L6,6 Z" fill="%23444"/></svg>');
  background-repeat: no-repeat;
  background-position: right 10px center;
  padding-right: 30px; /* 为下拉箭头留出空间 */
}

.in-table-select:focus {
  outline: none;
  border-color: #42b983;
  box-shadow: 0 0 0 2px rgba(66, 185, 131, 0.2);
}

/* 修改选择器下拉菜单样式，使其显示在表格之上 */
.in-table-select option {
  padding: 10px; /* 增加选项内边距 */
  white-space: normal; /* 允许文本换行 */
  line-height: 1.5; /* 增加选项行高 */
  min-height: 30px; /* 确保选项有足够高度 */
}

/* 表格行hover效果 */
tbody tr:hover {
  background-color: rgba(240, 240, 240, 0.5);
}

/* 选择框打开时的样式 */
.in-table-select:active, 
.in-table-select:focus {
  box-shadow: 0 0 0 2px rgba(66, 185, 131, 0.3);
}
.branch-comparison-container {
  width: 100%;
  padding: 20px;
  box-sizing: border-box;
  position: relative; /* Added to position the month switcher */
}
/* 确保下拉列表显示在最顶层 */
select {
  z-index: 100;
  position: relative;
}

/* 响应式布局 - 只保留小屏幕水平滚动的样式，移除列布局 */
@media (max-width: 1200px) {
  .comparison-content {
    /* 不再切换为列布局，保持水平排列并允许滚动 */
    flex-wrap: nowrap;
    overflow-x: auto;
  }
  
  th, td {
    padding: 12px 8px; /* 在小屏幕上稍微减小padding */
  }
  
  .branch-column {
    width: 130px; /* 在小屏幕上稍微减小宽度 */
  }
}
</style>