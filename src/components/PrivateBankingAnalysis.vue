<template>
  <div class="private-banking-container">
    <div class="header-section">
      <h2 class="title">私银客户发展分析 - {{ currentDate }}</h2>
    </div>
    
    <div class="checkbox-tabs">
      <label 
        v-for="(tab, index) in tabs" 
        :key="index" 
        :class="['checkbox-tab-item', { active: activeTab === index }]"
      >
        <input 
          type="radio" 
          name="tabSelect" 
          :value="index" 
          v-model="activeTab"
          class="tab-radio"
        >
        <span class="tab-label">{{ tab.name }}</span>
      </label>
    </div>
    
    <!-- Add threshold options below the tabs, aligned to the left -->
    <div class="threshold-options-container">
      <div class="threshold-options">
        <label 
          v-for="(threshold, index) in thresholds" 
          :key="index" 
          :class="['threshold-option', { active: activeThreshold === threshold.value }]"
        >
          <input 
            type="radio" 
            name="thresholdSelect" 
            :value="threshold.value" 
            v-model="activeThreshold"
            class="threshold-radio"
          >
          <span class="threshold-label">{{ threshold.label }}</span>
        </label>
      </div>
    </div>
    
    <div class="tab-content">
      <!-- 月日均私银客户 -->
      <private-banking-metrics
        v-if="activeTab === 0"
        :title="''"
        :data="monthlyAverageData"
        :branch-data="branchData"
        :use-checkboxes="true"
        :entity-type="getEntityTypeName()"
        :active-threshold="activeThreshold"
        :use-year-end-only="true"
        :use-growth-amount="true"
        :user-role="currentUserRole"
        :current-branch-name="currentEntityName"
      />
      
      <!-- 时点私银客户 -->
      <private-banking-metrics
        v-if="activeTab === 1"
        :title="''"
        :data="pointInTimeData"
        :branch-data="branchData"
        :use-checkboxes="true"
        :entity-type="getEntityTypeName()"
        :active-threshold="activeThreshold"
        :use-year-end-only="true"
        :use-growth-amount="true"
        :user-role="currentUserRole"
        :current-branch-name="currentEntityName"
      />
    </div>
    
    <!-- 全量私银签约客户独立区域 -->
    <div class="signed-customers-section">
      <h3 class="signed-customers-title">私银签约客户 - {{ currentDate }}</h3>
      <private-banking-signed-customers
        :data="signedCustomersData"
        :branch-data="branchData"
        :use-full-pie="true"
        :entity-type="getEntityTypeName()"
        :title-change="''"
        :label-change="{ customer: '客户较年初', asset: '资产较年初' }"
        :user-role="currentUserRole"
        :current-branch-name="currentEntityName"
      />
    </div>
  </div>
</template>

<script>
import PrivateBankingMetrics from './privateBanking/PrivateBankingMetrics.vue';
import PrivateBankingSignedCustomers from './privateBanking/PrivateBankingSignedCustomers.vue';
import { mapGetters } from 'vuex';
  
export default {
  name: 'PrivateBankingAnalysis',
  components: {
    PrivateBankingMetrics,
    PrivateBankingSignedCustomers
  },
  props: {
    roleLevel: {
      type: Number,
      default: 1
    }
  },
  data() {
    return {
      activeTab: 0,
      activeThreshold: '600w',
      thresholds: [
        { value: '600w', label: '600万元以上' },
        { value: '2000w', label: '2000万元以上' },
        { value: '10000w', label: '1亿元以上' }
      ],
      tabs: [
        { name: '月日均私银客户' },
        { name: '时点私银客户' }
      ],
      // 预置的实体列表
      branchList: [], // 分行列表
      outletList: [], // 网点列表
      managerList: [], // 客户经理列表
      // 将在mounted中初始化这些数据
      monthlyAverageData: {},
      pointInTimeData: {},
      signedCustomersData: {},
      allBranchData: {}, // 存储所有类型的实体数据
      branchData: {}, // 当前选中的实体数据类型
      currentDate: this.formatYearMonth(new Date())
    };
  },
  computed: {
    ...mapGetters('user', [
      'isBranch',
      'isDivision', 
      'isOutlet'
    ]),
    
    // 新增计算属性：确定当前用户角色
    currentUserRole() {
      if (this.isBranch) return 'branch';
      if (this.isDivision) return 'branch'; // 为了排名展示，将分行视为branch
      if (this.isOutlet) return 'outlet';
      return 'headquarters';
    },
    
    // 新增计算属性：确定当前实体名称
    currentEntityName() {
      // 根据角色返回默认实体名称
      if (this.isBranch) {
        // 当用户是支行用户时
        return this.branchList.length > 0 ? this.branchList[0] : '一支';
      } else if (this.isDivision) {
        // 当用户是分行用户时
        return this.outletList.length > 0 ? this.outletList[0] : '东山支行营业室';
      } else if (this.isOutlet) {
        // 当用户是网点用户时
        return this.managerList.length > 0 ? this.managerList[0] : '王明经理';
      }
      return '';
    }
  },
  created() {
    // 禁用 "你似乎尚未在此存储库中设置测试" 提示
    if (window.sessionStorage) {
      window.sessionStorage.setItem('vscode-test-notification', 'dismissed');
    }
    
    // 初始化实体列表
    this.initEntityLists();
    
    // 生成所有数据类型，确保数据之间有真实差异
    const allData = this.generateAllMetricsData();
    // 生成完整实体数据集
    const allEntityData = this.generateTypedEntityData();
    
    // 使用预生成的数据
    this.monthlyAverageData = allData.monthlyAverage;
    this.pointInTimeData = allData.pointInTime;
    this.signedCustomersData = this.generateSignedCustomersData();
    this.allBranchData = allEntityData; // 存储所有类型的分行数据
    // 立即初始化为正确的分行数据类型（默认为月日均）
    this.branchData = allEntityData.monthlyAverage;
  },
  methods: {
    // 格式化日期为"年月"格式
    formatYearMonth(date) {
      const year = date.getFullYear();
      const month = date.getMonth() + 1; // JavaScript月份从0开始，需要+1
      return `${year}年${month}月`;
    },
    
    // 初始化实体列表
    initEntityLists() {
      // 分行列表
      const branchNames = [
        '一支', '二支', '东山', '德政', '同福', '琶州数字', '云山', '荔湾', '西华', 
        '北京', '大德', '流花', '环城', '天河', '芳村', '开发区', '三支', '高新', 
        '花城', '东城', '粤秀', '五羊', '南方', '天平架', '海印', '花都', '从化', 
        '番禺', '南沙', '华南', '增城', '新塘'
      ];
      
      this.branchList = branchNames.map(name => name);
      
      // 网点列表 - 东山分行下的网点
      const outletNames = [
        '东山支行营业室', '东山庙前直街支行', '东山农林下路支行', 
        '东山署前路支行', '东山龟岗大道支行', '东山五羊新城支行',
        '东山中山二路支行', '东山达道路支行', '东山共和西路支行',
        '东山寺右南路支行', '东山新河浦支行'
      ];
      
      this.outletList = outletNames;
      
      // 客户经理列表 - 网点下的客户经理
      const managerNames = [
        '王明', '李红', '张伟', '刘芳', '陈强', 
        '赵丽', '钱磊', '孙慧', '周鹏', '吴婷',
        '郑阳', '冯洁', '何琼', '朱丹', '林威'
      ];
      
      this.managerList = managerNames.map(name => name + '经理');
    },
    
    // 根据当前角色获取实体类型名称
    getEntityTypeName() {
      if (this.isBranch) return '分行';
      if (this.isDivision) return '网点';
      if (this.isOutlet) return '客户经理';
      return '机构';
    },
    
    // 获取当前角色可见的实体列表
    getCurrentEntities() {
      if (this.isBranch) return this.branchList;
      if (this.isDivision) return this.outletList;
      if (this.isOutlet) return this.managerList;
      return this.branchList; // 默认返回分行列表
    },
    
    // 生成所有类型的指标数据，确保它们之间有显著差异
    generateAllMetricsData() {
      // 基础种子数据，用于生成不同但相关的数据
      const baseData = {
        '600w': {
          customer: {
            startValue: 310,
            growthMin: 10,
            growthMax: 18,
          },
          asset: {
            startValue: 240, 
            growthMin: 8,
            growthMax: 16,
          }
        },
        '2000w': {
          customer: {
            startValue: 115,
            growthMin: 4,
            growthMax: 8,
          },
          asset: {
            startValue: 175,
            growthMin: 6,
            growthMax: 11,
          }
        },
        '10000w': {
          customer: {
            startValue: 33,
            growthMin: 1.5,
            growthMax: 3,
          },
          asset: {
            startValue: 78,
            growthMin: 3,
            growthMax: 5,
          }
        }
      };
      
      // 根据不同角色调整基础数据
      const adjustDataForRole = (data) => {
        if (this.isDivision) {
          // 分行用户查看网点数据，数值相对较小
          Object.keys(data).forEach(threshold => {
            data[threshold].customer.startValue = Math.round(data[threshold].customer.startValue * 0.3);
            data[threshold].asset.startValue = Math.round(data[threshold].asset.startValue * 0.3);
          });
        } else if (this.isOutlet) {
          // 网点用户查看客户经理数据，数值更小
          Object.keys(data).forEach(threshold => {
            data[threshold].customer.startValue = Math.round(data[threshold].customer.startValue * 0.1);
            data[threshold].asset.startValue = Math.round(data[threshold].asset.startValue * 0.1);
          });
        }
        return data;
      };
      
      const adjustedBaseData = adjustDataForRole({...baseData});
      
      // 各类型数据的特性系数 - 显著增加差异性
      const typeCharacteristics = {
        monthlyAverage: {
          // 月日均：平稳增长，数值较低
          customerStartFactor: 0.85,    // 较低的起点
          customerGrowthFactor: 0.7,    // 较慢的增长率
          assetStartFactor: 0.9,        // 较低的资产起点
          assetGrowthFactor: 0.8,       // 较慢的资产增长率
          growthPattern: 'steady',      // 稳定型增长
          fluctuation: 0.05,            // 非常小的波动
          description: "月日均数据以稳定均衡为特点，增长较为平稳"
        },
        pointInTime: {
          // 时点：波动大，高增长，数值高
          customerStartFactor: 1.65,    // 显著更高起点
          customerGrowthFactor: 2.2,    // 显著更高增长率
          assetStartFactor: 1.75,       // 显著更高资产起点
          assetGrowthFactor: 2.4,       // 显著更高资产增长率
          growthPattern: 'volatile',    // 波动型增长
          fluctuation: 0.45,            // 显著波动
          description: "时点数据显著高于月日均，波动非常大"
        }
      };
      
      // 生成年末值序列，确保所有值为整数且所有增长量都不为0
      const generateYearEndValues = (startValue, monthlyGrowthMin, monthlyGrowthMax, pattern, fluctuation = 0.2) => {
        // 年末数据 - 2022年末, 2023年末, 2024年末, 2025年6月
        let yearEndValues = [];
        
        // 2022年初假设值（用于计算2022年末较年初增长）
        const base2022Start = Math.round(startValue * 0.65); // 2022年初是2022年末起始值的65%
        
        // 2022年末基准值
        const base2022End = Math.round(startValue * 0.85); // 2022年末是起始值的85%
        yearEndValues.push(base2022End);
        
        // 根据增长模式调整增长率
        let growth2023Factor, growth2024Factor, growth2025Factor;
        
        if (pattern === 'volatile') {
          // 波动型增长：2023年高，2024年低，2025年再高
          growth2023Factor = 1.6;
          growth2024Factor = 0.5;
          growth2025Factor = 1.8;
        } else {
          // 稳定型增长：较为均衡
          growth2023Factor = 1.0;
          growth2024Factor = 1.1;
          growth2025Factor = 1.0;
        }
        
        // 确保增长值不为0的函数
        const ensureMinimumGrowth = (baseValue, growthValue) => {
          // 如果增长值太小，则强制设置一个最小增长值
          const minGrowthPercentage = 0.02; // 至少2%的增长
          const minimumGrowth = Math.max(Math.round(baseValue * minGrowthPercentage), 1);
          return Math.max(growthValue, minimumGrowth);
        };
        
        // 2023年末 - 基于2022年末增长，应用模式因子
        let growth2023 = (monthlyGrowthMin + monthlyGrowthMax) / 2 * 12 * growth2023Factor * (0.9 + Math.random() * 0.2);
        growth2023 = ensureMinimumGrowth(base2022End, growth2023);
        const value2023 = Math.round(base2022End + growth2023);
        yearEndValues.push(value2023);
        
        // 2024年末 - 基于2023年末增长，应用模式因子
        let growth2024 = (monthlyGrowthMin + monthlyGrowthMax) / 2 * 12 * growth2024Factor * (0.9 + Math.random() * 0.2);
        growth2024 = ensureMinimumGrowth(value2023, growth2024);
        const value2024 = Math.round(value2023 + growth2024);
        yearEndValues.push(value2024);
        
        // 2025年6月 - 基于2024年末增长的一半，应用模式因子
        let growth2025Half = (monthlyGrowthMin + monthlyGrowthMax) / 2 * 6 * growth2025Factor * (0.9 + Math.random() * 0.2);
        growth2025Half = ensureMinimumGrowth(value2024, growth2025Half);
        const value2025Half = Math.round(value2024 + growth2025Half);
        yearEndValues.push(value2025Half);
        
        // 保存用于计算2022年初值
        yearEndValues.base2022Start = base2022Start;
        
        return yearEndValues;
      };
      
      // 计算较年初的增长量，确保所有值都大于0
      const calculateGrowthAmount = (absoluteValues) => {
        // 使用之前保存的2022年初值
        const base2022Start = absoluteValues.base2022Start;
        
        // 确保增长量至少为1
        const ensurePositiveGrowth = (value) => Math.max(value, 1);
        
        return [
          ensurePositiveGrowth(absoluteValues[0] - base2022Start), // 2022年末较2022年初增长
          ensurePositiveGrowth(absoluteValues[1] - absoluteValues[0]), // 2023年末较2022年末
          ensurePositiveGrowth(absoluteValues[2] - absoluteValues[1]), // 2024年末较2023年末
          ensurePositiveGrowth(absoluteValues[3] - absoluteValues[2]), // 2025年6月较2024年末
        ];
      };
      
      // 生成每种类型的数据
      const result = {};
      
      // 为每种类型定义特殊的年度颜色
      const yearColors = [
        '#91cc75', // 2022年 - 绿色
        '#5470c6', // 2023年 - 蓝色
        '#ee6666', // 2024年 - 红色
        '#fac858'  // 2025年 - 黄色
      ];
      
      Object.entries(typeCharacteristics).forEach(([type, characteristics]) => {
        result[type] = {
          thresholds: this.thresholds,
          months: ['2022年末', '2023年末', '2024年末', '2025年6月'],
          customerData: {},
          assetData: {},
          yearColors: yearColors // 添加年度颜色数据
        };
        
        // 为每个阈值生成数据
        Object.entries(adjustedBaseData).forEach(([threshold, data]) => {
          // 客户数据 - 确保整数值
          const customerStartValue = Math.round(data.customer.startValue * characteristics.customerStartFactor);
          const customerGrowthMin = data.customer.growthMin * characteristics.customerGrowthFactor;
          const customerGrowthMax = data.customer.growthMax * characteristics.customerGrowthFactor;
          
          const customerAbsolute = generateYearEndValues(
            customerStartValue,
            customerGrowthMin,
            customerGrowthMax,
            characteristics.growthPattern,
            characteristics.fluctuation
          );
          
          // 资产数据 - 确保整数
          const assetStartValue = Math.round(data.asset.startValue * characteristics.assetStartFactor);
          const assetGrowthMin = data.asset.growthMin * characteristics.assetGrowthFactor;
          const assetGrowthMax = data.asset.growthMax * characteristics.assetGrowthFactor;
          
          const assetAbsolute = generateYearEndValues(
            assetStartValue,
            assetGrowthMin,
            assetGrowthMax,
            characteristics.growthPattern,
            characteristics.fluctuation
          );
          
          // 计算较年初的增长量
          const customerGrowthAmount = calculateGrowthAmount(customerAbsolute);
          const assetGrowthAmount = calculateGrowthAmount(assetAbsolute);
          
          // 添加到结果
          result[type].customerData[threshold] = {
            absolute: customerAbsolute.slice(0, 4), // 去掉base2022Start属性
            growthAmount: customerGrowthAmount
          };
          
          result[type].assetData[threshold] = {
            absolute: assetAbsolute.slice(0, 4), // 去掉base2022Start属性
            growthAmount: assetGrowthAmount
          };
        });
      });
      
      return {
        monthlyAverage: result.monthlyAverage,
        pointInTime: result.pointInTime
      };
    },
    
    // 生成实体数据，不同类型各不相同
    generateTypedEntityData() {
      // 不同类型的数据调整因子 - 加强差异
      const typeFactors = {
        monthlyAverage: { customer: 0.8, asset: 0.85 },  // 月日均数据较低
        pointInTime: { customer: 1.8, asset: 2.0 }       // 时点数据明显更高
      };
      
      // 获取当前角色可见的实体列表
      const entities = this.getCurrentEntities();
      
      // 实体分组和因子系统，基于业务战略考量分配因子
      const entityGroups = {
        // 战略重点实体 - 显著高于平均水平
        strategic: {
          factor: { customer: 1.4, asset: 1.5 }
        },
        // 成长型实体 - 高于平均水平
        growing: {
          factor: { customer: 1.2, asset: 1.3 }
        },
        // 稳定型实体 - 接近平均水平
        stable: {
          factor: { customer: 1.0, asset: 1.0 }
        },
        // 基础型实体 - 略低于平均水平
        basic: {
          factor: { customer: 0.8, asset: 0.9 }
        },
        // 发展中实体 - 明显低于平均水平
        developing: {
          factor: { customer: 0.6, asset: 0.7 }
        }
      };
      
      // 根据角色调整基准值范围
      const getBaseConfigForRole = (threshold) => {
        const defaultConfig = {
          '600w': { customer: { min: 15, max: 50 }, asset: { min: 8, max: 30 } },
          '2000w': { customer: { min: 8, max: 30 }, asset: { min: 10, max: 35 } },
          '10000w': { customer: { min: 3, max: 15 }, asset: { min: 15, max: 40 } }
        }[threshold];
        
        if (this.isDivision) {
          // 分行用户看网点数据，数值较小
          return {
            customer: { min: defaultConfig.customer.min * 0.3, max: defaultConfig.customer.max * 0.3 },
            asset: { min: defaultConfig.asset.min * 0.3, max: defaultConfig.asset.max * 0.3 }
          };
        } else if (this.isOutlet) {
          // 网点用户看客户经理数据，数值更小
          return {
            customer: { min: defaultConfig.customer.min * 0.1, max: defaultConfig.customer.max * 0.1 },
            asset: { min: defaultConfig.asset.min * 0.1, max: defaultConfig.asset.max * 0.1 }
          };
        }
        
        return defaultConfig;
      };
      
      // 随机分配实体到分组
      const assignEntityGroups = (entities) => {
        const result = {};
        const groups = Object.keys(entityGroups);
        const groupSizes = {
          strategic: Math.ceil(entities.length * 0.15), // 15%
          growing: Math.ceil(entities.length * 0.25),   // 25%
          stable: Math.ceil(entities.length * 0.25),    // 25%
          basic: Math.ceil(entities.length * 0.20),     // 20%
          developing: Math.ceil(entities.length * 0.15) // 15%
        };
        
        // 打乱实体列表
        const shuffled = [...entities].sort(() => 0.5 - Math.random());
        
        let startIndex = 0;
        groups.forEach(group => {
          const endIndex = Math.min(startIndex + groupSizes[group], shuffled.length);
          const groupEntities = shuffled.slice(startIndex, endIndex);
          
          groupEntities.forEach(entity => {
            result[entity] = group;
          });
          
          startIndex = endIndex;
        });
        
        return result;
      };
      
      const entityGroupMap = assignEntityGroups(entities);
      
      // 添加关联性: 客户数量和资产之间有一定相关性，但不完全线性
      const addCorrelationFactor = (entity) => {
        // 基础随机因子: 0.9-1.1
        const baseFactor = 0.9 + Math.random() * 0.2;
        
        // 特性随机因子: 根据实体类型调整
        const group = entityGroupMap[entity] || 'stable';
        let characteristicFactor = 1.0;
        
        switch (group) {
          case 'strategic': 
            // 战略实体: 客户少但资产高的可能性增加
            characteristicFactor = Math.random() < 0.7 ? 1.2 : 0.9;
            break;
          case 'growing':
            // 成长型: 客户多但资产增长可能更快
            characteristicFactor = Math.random() < 0.6 ? 1.15 : 0.95;
            break;
          case 'developing':
            // 发展中: 可能吸引更多小客户
            characteristicFactor = Math.random() < 0.7 ? 0.85 : 1.05;
            break;
          default:
            // 其他: 更加均衡
            characteristicFactor = Math.random() < 0.5 ? 1.05 : 0.95;
        }
        
        return baseFactor * characteristicFactor;
      };
      
      // 生成每种类型的实体数据
      const entityData = {};
      
      // 为每个类型生成数据
      ['monthlyAverage', 'pointInTime'].forEach(type => {
        const typeFactor = typeFactors[type];
        const result = {};
        
        // 为每个资产阈值生成实体数据
        ['600w', '2000w', '10000w'].forEach(threshold => {
          result[threshold] = {
            customers: {},
            assets: {},
            growthAmount: {} // 较年初的增长量
          };
          
          // 获取当前角色的基础值范围
          const baseConfig = getBaseConfigForRole(threshold);
          
          entities.forEach(entity => {
            // 获取实体分组和基础因子
            const group = entityGroupMap[entity] || 'stable';
            const factor = entityGroups[group].factor;
            
            // 计算客户数 - 应用实体因子、类型因子和基础随机值
            const customerRange = baseConfig.customer;
            const customerBase = customerRange.min + Math.random() * (customerRange.max - customerRange.min);
            // 确保结果为整数
            const customerCount = Math.round(customerBase * factor.customer * typeFactor.customer);
            result[threshold].customers[entity] = customerCount;
            
            // 计算资产 - 应用实体因子、类型因子、基础随机值，并增加与客户数的相关性
            const assetRange = baseConfig.asset;
            const assetBase = assetRange.min + Math.random() * (assetRange.max - assetRange.min);
            const correlationFactor = addCorrelationFactor(entity);
            // 确保结果为整数
            const assetValue = Math.round(assetBase * factor.asset * typeFactor.asset * correlationFactor);
            result[threshold].assets[entity] = assetValue;
            
            // 计算较年初的增长量 (为时点数据和月日均数据设置不同的增长率)
            const yearStartFactor = type === 'pointInTime' ? 
              0.65 + Math.random() * 0.1 : // 时点数据增长更大 (65%-75%的年初比例)
              0.85 + Math.random() * 0.08;  // 月日均数据增长更稳定 (85%-93%的年初比例)
            
            const customerYearStart = Math.round(customerCount * yearStartFactor);
            const assetYearStart = Math.round(assetValue * yearStartFactor);
            
            result[threshold].growthAmount[entity] = {
              customer: Math.max(customerCount - customerYearStart, 1), // 确保至少增长1
              asset: Math.max(assetValue - assetYearStart, 1) // 确保至少增长1
            };
          });
        });
        
        entityData[type] = result;
      });
      
      return entityData;
    },
    
    // 生成签约客户数据
    generateSignedCustomersData() {
      // 获取当前角色可见的实体列表
      const entities = this.getCurrentEntities();
      
      // 根据角色调整数据规模
      const scaleFactor = this.isBranch ? 1.0 : 
                         this.isDivision ? 0.3 : 
                         this.isOutlet ? 0.1 : 1.0;
      
      // 为各实体生成覆盖率数据
      const generateEntityCoverageRates = () => {
        // 实体特性分组 - 根据表现划分
        const entityPerformanceGroups = {
          highPerformers: Math.ceil(entities.length * 0.2),    // 20%
          mediumPerformers: Math.ceil(entities.length * 0.3),  // 30%
          lowPerformers: Math.ceil(entities.length * 0.3),     // 30%
          weakPerformers: Math.ceil(entities.length * 0.2)     // 20%
        };
        
        // 打乱实体列表并按绩效分组
        const shuffled = [...entities].sort(() => 0.5 - Math.random());
        const groupedEntities = {};
        
        let startIndex = 0;
        Object.entries(entityPerformanceGroups).forEach(([group, count]) => {
          const endIndex = Math.min(startIndex + count, shuffled.length);
          groupedEntities[group] = shuffled.slice(startIndex, endIndex);
          startIndex = endIndex;
        });
        
        // 生成覆盖率
        return entities.map(entity => {
          let baseRate = 0.75; // 默认基础覆盖率
          
          // 基于绩效组调整覆盖率
          if (groupedEntities.highPerformers.includes(entity)) {
            baseRate = 0.85;
          } else if (groupedEntities.mediumPerformers.includes(entity)) {
            baseRate = 0.78;
          } else if (groupedEntities.lowPerformers.includes(entity)) {
            baseRate = 0.72;
          } else if (groupedEntities.weakPerformers.includes(entity)) {
            baseRate = 0.65;
          }
          
          const fluctuation = (Math.random() * 0.05) - 0.025; // -0.025 到 0.025 的随机浮动
          
          // 保留一位小数
          const rate = Math.min(0.95, Math.max(0.55, baseRate + fluctuation));
          return {
            branch: entity,
            rate: Math.round(rate * 10) / 10 // 确保最多一位小数
          };
        });
      };
      
      // 生成实体较年初增长数据
      const generateEntityGrowthDistribution = () => {
        // 实体绩效分组
        const entityPerformanceGroups = {
          highPerformers: Math.ceil(entities.length * 0.2),
          mediumPerformers: Math.ceil(entities.length * 0.3),
          lowPerformers: Math.ceil(entities.length * 0.3),
          weakPerformers: Math.ceil(entities.length * 0.2)
        };
        
        // 分组的基础值范围
        const baseRanges = {
          highPerformers: { min: 35, max: 45 },
          mediumPerformers: { min: 25, max: 35 },
          lowPerformers: { min: 15, max: 25 },
          weakPerformers: { min: 5, max: 15 }
        };
        
        // 根据角色调整基础值
        Object.keys(baseRanges).forEach(group => {
          baseRanges[group].min *= scaleFactor;
          baseRanges[group].max *= scaleFactor;
        });
        
        // 打乱实体列表并按绩效分组
        const shuffled = [...entities].sort(() => 0.5 - Math.random());
        const groupedEntities = {};
        
        let startIndex = 0;
        Object.entries(entityPerformanceGroups).forEach(([group, count]) => {
          const endIndex = Math.min(startIndex + count, shuffled.length);
          groupedEntities[group] = shuffled.slice(startIndex, endIndex);
          startIndex = endIndex;
        });
        
        // 生成各实体的较年初增长客户数量
        return entities.map(entity => {
          let baseRange = baseRanges.mediumPerformers; // 默认中等表现
          
          // 根据实体分组获取基础范围
          Object.entries(groupedEntities).forEach(([group, groupEntities]) => {
            if (groupEntities.includes(entity)) {
              baseRange = baseRanges[group];
            }
          });
          
          // 在范围内生成随机值
          const value = Math.floor(baseRange.min + Math.random() * (baseRange.max - baseRange.min));
          
          return {
            name: entity,
            value: Math.max(Math.round(value), 1) // 确保至少有1个客户
          };
        });
      };
      
      // 生成各实体覆盖率数据
      const coverageRates = generateEntityCoverageRates();
      
      // 生成各实体较年初增长客户分布
      const branchDistribution = generateEntityGrowthDistribution();
      
      // 计算总增长客户数
      const totalGrowthCustomers = branchDistribution.reduce((sum, item) => sum + item.value, 0);
      
      // 计算各资产段的客户分布，使总和与总客户数一致
      const calculateAssetDistribution = (total) => {
        // 基础比例
        const baseRatios = {
          '600万-2000万': 0.8,
          '2000万-5000万': 0.135,
          '5000万-1亿': 0.05,
          '1亿以上': 0.015
        };
        
        // 应用随机波动，确保总和为1
        let adjustedRatios = {};
        let sumRatios = 0;
        
        Object.entries(baseRatios).forEach(([key, ratio]) => {
          // 添加-3%到+3%的随机波动
          const adjustedRatio = ratio * (0.97 + Math.random() * 0.06);
          adjustedRatios[key] = adjustedRatio;
          sumRatios += adjustedRatio;
        });
        
        // 调整以确保总和为1
        Object.keys(adjustedRatios).forEach(key => {
          adjustedRatios[key] = adjustedRatios[key] / sumRatios;
        });
        
        // 计算各段人数，确保总和与total相等
        let result = [];
        let remainingTotal = total;
        
        Object.entries(adjustedRatios).forEach(([key, ratio], index, arr) => {
          if (index === arr.length - 1) {
            // 最后一项取剩余值，确保总和与total相等
            result.push({ name: key, value: remainingTotal });
          } else {
            const value = Math.round(total * ratio);
            result.push({ name: key, value });
            remainingTotal -= value;
          }
        });
        
        return result;
      };
      
      // 根据角色调整客户总数
      const totalCustomers = Math.round(3256 * scaleFactor);
      // 年初客户数量
      const yearStartCustomers = Math.round(totalCustomers * 0.85);
      // 客户增长量
      const customerGrowth = totalCustomers - yearStartCustomers;
      
      // 生成全部客户资产分布
      const assetDistribution = calculateAssetDistribution(totalCustomers);
      
      // 生成增长客户资产分布
      const growthAssetDistribution = calculateAssetDistribution(customerGrowth);
      
      // 计算客户资产总额，假设各资产段的平均值
      const calculateTotalAssets = (distribution) => {
        const avgValues = {
          '600万-2000万': 1300, // 单位：万
          '2000万-5000万': 3500,
          '5000万-1亿': 7500,
          '1亿以上': 15000
        };
        
        return distribution.reduce((sum, item) => {
          return sum + (item.value * (avgValues[item.name] || 1300)) / 10000; // 转换为亿
        }, 0);
      };
      
      const totalAssets = calculateTotalAssets(assetDistribution);
      // 年初资产规模
      const yearStartAssets = Math.round(totalAssets * 0.85);
      // 资产增长量
      const assetGrowth = totalAssets - yearStartAssets;
      
      return {
        summary: {
          customerCount: totalCustomers,
          totalAssets: Math.round(totalAssets), // 确保为整数
          customerGrowth: customerGrowth, // 较年初客户增长量
          assetGrowth: Math.round(assetGrowth) // 较年初资产增长量
        },
        assetDistribution: assetDistribution,
        coverageRates: coverageRates,
        growth: {
          summary: {
            customerCount: customerGrowth,
            totalAssets: Math.round(assetGrowth), // 确保为整数
          },
          assetDistribution: growthAssetDistribution,
          branchDistribution: branchDistribution
        }
      };
    }
  },
  watch: {
    // 监听标签变化，根据不同标签类型更新分行数据
    activeTab(newVal) {
      if (newVal <= 1) {
        const dataTypes = ['monthlyAverage', 'pointInTime'];
        this.branchData = this.allBranchData[dataTypes[newVal]];
      }
    }
  }
};
</script>

<style scoped>
.private-banking-container {
  width: 100%;
  margin: 0 auto;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.title {
  color: #2c3e50;
  font-size: 20px;
  text-align: left;
  margin: 0;
}

/* Updated container for threshold options - now aligned to the left */
.threshold-options-container {
  display: flex;
  justify-content: flex-start; /* Changed from center to flex-start */
  margin-bottom: 20px;
  margin-top: -10px;
  padding-left: 0; /* Ensure no left padding */
}

.threshold-options {
  display: flex;
  gap: 12px;
}

.threshold-option {
  position: relative;
  padding: 8px 12px;
  cursor: pointer;
  color: #666;
  display: flex;
  align-items: center;
  transition: all 0.3s;
  border-radius: 4px;
  border: 1px solid #ddd;
}

.threshold-option.active {
  background-color: #f0f8ff;
  border-color: #42b983;
}

.threshold-radio {
  position: absolute;
  opacity: 0;
  cursor: pointer;
}

.threshold-label {
  position: relative;
  padding-left: 24px;
  cursor: pointer;
}

.threshold-label:before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  border: 2px solid #ddd;
  border-radius: 50%;
  background-color: white;
  transition: all 0.3s;
}

.threshold-option.active .threshold-label {
  color: #42b983;
  font-weight: bold;
}

.threshold-option.active .threshold-label:before {
  border-color: #42b983;
}

.threshold-option.active .threshold-label:after {
  content: '';
  position: absolute;
  left: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #42b983;
}

/* 新的勾选式选项卡样式 */
.checkbox-tabs {
  display: flex;
  border-bottom: 1px solid #ddd;
  margin-bottom: 20px;
}

.checkbox-tab-item {
  position: relative;
  padding: 12px 20px;
  cursor: pointer;
  color: #666;
  display: flex;
  align-items: center;
  transition: all 0.3s;
}

.tab-radio {
  position: absolute;
  opacity: 0;
  cursor: pointer;
}

.tab-label {
  position: relative;
  padding-left: 26px;
  cursor: pointer;
}

.tab-label:before {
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

.checkbox-tab-item.active .tab-label {
  color: #42b983;
  font-weight: bold;
}

.checkbox-tab-item.active .tab-label:before {
  border-color: #42b983;
}

.checkbox-tab-item.active .tab-label:after {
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

.checkbox-tab-item:hover .tab-label {
  color: #42b983;
}

.checkbox-tab-item:hover .tab-label:before {
  border-color: #42b983;
}

.tab-content {
  min-height: 500px;
  background-color: #fff;
  border-radius: 0;
  padding: 10px 0;
}

/* 新增：全量签约客户独立区域样式 */
.signed-customers-section {
  margin-top: 30px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.signed-customers-title {
  color: #2c3e50;
  font-size: 18px;
  text-align: left;
  margin: 0 0 20px 0;
  font-weight: 600;
}
</style>