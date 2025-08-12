<template>
  <div :class="['business-dashboard', {'dashboard-mode': isDashboardMode}]">
    
    <!-- 网点用户提示 -->
    <div class="role-alert warning" v-if="isOutlet">
      <i class="fas fa-exclamation-triangle"></i>
      网点用户可查看本网点相关数据及对比分析
    </div>
    
    <!-- 支行用户提示 -->
    <div class="role-alert success" v-if="isDivision">
      <i class="fas fa-check-circle"></i>
      支行用户可查看本支行汇总数据及详细分析
    </div>
    
    <!-- 分行用户提示 -->
    <div class="role-alert info" v-if="isBranch">
      <i class="fas fa-info-circle"></i>
      分行用户可查看所有支行汇总数据及详细对比分析
    </div>
    
    <!-- 业绩对比分析部分 -->
    <div class="analysis-section">
      <h2 class="section-title">
        私银业务竞争力仪表盘 - {{ currentDate }}
        <div class="role-indicator">
          <i class="fas fa-filter"></i>
          {{ roleFilterText }}
        </div>
      </h2>
      <branch-comparison-chart 
        :role-level="roleLevel"
        :key="componentRefreshKey" 
        ref="branchComparisonChart"
      />
    </div>
    
    <!-- 私银客户发展分析部分 -->
    <div class="analysis-section">
      <private-banking-analysis 
        :role-level="roleLevel" 
        :key="componentRefreshKey"
        ref="privateBankingAnalysis"
      />
    </div>
    
    <!-- 添加角色切换器 -->
    <role-switcher @role-changed="handleRoleChange" />
  </div>
</template>

<script>
import BranchComparisonChart from '@/components/BranchComparisonChart.vue';
import PrivateBankingAnalysis from '@/components/PrivateBankingAnalysis.vue';
import RoleSwitcher from '@/components/RoleSwitcher.vue';
import { mapGetters } from 'vuex';

export default {
  name: 'BankingAnalysisDashboard',
  components: {
    BranchComparisonChart,
    PrivateBankingAnalysis,
    RoleSwitcher
  },
  props: {
    isDashboardMode: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    ...mapGetters('user', [
      'isBranch',
      'isDivision', 
      'isOutlet',
      'currentRoleName',
      'roleLevel'
    ]),
    
    // 根据角色显示不同的数据范围提示
    roleFilterText() {
      if (this.isBranch) return '当前显示: 全部支行数据';
      if (this.isDivision) return '当前显示: 本支行数据';
      if (this.isOutlet) return '当前显示: 网点对比数据';
      return '当前显示: 总行数据';
    }
  },
  data() {
    return {
      currentDate: this.formatYearMonth(new Date()),
      componentRefreshKey: 0, // 用于强制子组件刷新的key
      previousRoleState: {
        isBranch: false,
        isDivision: false, 
        isOutlet: false
      }
    };
  },
  created() {
    // 检测是否在大屏模式下
    if (this.$route.query.mode === 'dashboard') {
      document.body.classList.add('dashboard-mode');
    }
    
    // 初始化前一个角色状态
    this.previousRoleState = {
      isBranch: this.isBranch,
      isDivision: this.isDivision,
      isOutlet: this.isOutlet
    };
  },
  beforeDestroy() {
    // 离开页面时移除类
    document.body.classList.remove('dashboard-mode');
  },
  watch: {
    // 监听角色变化
    isBranch(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.refreshOnRoleChange();
      }
    },
    isDivision(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.refreshOnRoleChange();
      }
    },
    isOutlet(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.refreshOnRoleChange();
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
        
        // 刷新组件数据
        this.refreshOnRoleChange();
      }
    },
    
    // 角色变化时刷新数据
    refreshOnRoleChange() {
      console.log(`角色已切换，刷新数据，当前角色: ${this.currentRoleName}`);
      
      // 方法1：通过key强制组件重新渲染
      this.componentRefreshKey += 1;
      
      // 方法2：调用子组件的刷新方法（如果子组件有提供）
      this.$nextTick(() => {
        // 如果子组件提供了刷新方法，则调用
        if (this.$refs.branchComparisonChart && typeof this.$refs.branchComparisonChart.refreshData === 'function') {
          this.$refs.branchComparisonChart.refreshData();
        }
        
        if (this.$refs.privateBankingAnalysis && typeof this.$refs.privateBankingAnalysis.refreshData === 'function') {
          this.$refs.privateBankingAnalysis.refreshData();
        }
      });
    },
    
    refreshData() {
      // 实现数据刷新逻辑
      // 可根据不同角色获取不同范围的数据
      console.log(`刷新数据，当前角色: ${this.currentRoleName}`);
      this.refreshOnRoleChange();
    },
    
    formatYearMonth(date) {
      const year = date.getFullYear();
      const month = date.getMonth() + 1; // JavaScript月份从0开始，需要+1
      return `${year}年${month}月`;
    },
    
    // 根据角色返回实体级别名称
    getEntityLevelName() {
      if (this.isBranch) return '支行';
      if (this.isDivision) return '支行';
      if (this.isOutlet) return '网点';
      return '机构';
    }
  }
};
</script>

<style scoped>
.business-dashboard {
  max-width: 1500px;
  width: 95%;
  margin: 0 auto;
  padding: 20px;
}

.dashboard-title {
  color: #2c3e50;
  font-size: 28px;
  text-align: center;
  margin-bottom: 30px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
}

.role-tag {
  font-size: 14px;
  color: #7f8c8d;
  margin-left: 10px;
  font-weight: normal;
  background-color: #f8f9fa;
  padding: 4px 10px;
  border-radius: 20px;
}

.analysis-section {
  margin-bottom: 40px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.section-title {
  color: #2c3e50;
  font-size: 22px;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #f2f2f2;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* 移除私银客户发展分析的外部边框，因为现在已经在section中有边框了 */
.analysis-section:last-child .tab-content {
  box-shadow: none;
  padding: 0;
}

/* 大屏模式特定样式 */
.business-dashboard.dashboard-mode {
  font-size: 16px; /* 增大字体 */
}

.dashboard-mode .chart-container {
  height: 300px; /* 调整图表高度 */
}

/* 角色相关样式 */
.role-alert {
  background-color: #fff3e0;
  color: #e67e22;
  padding: 12px 16px;
  border-radius: 6px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
}

.role-alert.success {
  background-color: #e8f5e9;
  color: #4caf50;
}

.role-alert.info {
  background-color: #e3f2fd;
  color: #2196f3;
}

.role-alert.warning {
  background-color: #fff8e1;
  color: #ff9800;
}

.role-alert i {
  font-size: 16px;
}

.role-indicator {
  background-color: #f8f9fa;
  border-radius: 4px;
  padding: 6px 12px;
  font-size: 13px;
  color: #666;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .dashboard-title {
    font-size: 24px;
    flex-direction: column;
  }
  
  .role-tag {
    margin-left: 0;
    margin-top: 8px;
  }
  
  .section-title {
    font-size: 20px;
    flex-direction: column;
    align-items: flex-start;
  }
  
  .role-indicator {
    margin-top: 8px;
  }
  
  .analysis-section {
    padding: 15px;
  }
}
</style>