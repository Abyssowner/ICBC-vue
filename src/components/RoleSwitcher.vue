<template>
  <div class="role-switcher">
    <div class="role-switcher-toggle" @click="toggleSwitcher">
      <i class="fas fa-users-cog"></i>
      角色切换
    </div>
    
    <div class="role-switcher-panel" v-if="showSwitcher">
      <div class="role-switcher-header">
        <h3>选择角色视角</h3>
        <button class="close-btn" @click="toggleSwitcher">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="role-options">
        <!-- 分行角色 -->
        <div 
          :class="['role-option', { active: isBranch }]"
          @click="switchRole('branch')"
        >
          <div class="role-icon">
            <i class="fas fa-building"></i>
          </div>
          <div class="role-info">
            <div class="role-name">分行</div>
            <div class="role-desc">查看全行支行数据</div>
          </div>
          <div class="role-check">
            <i class="fas fa-check-circle" v-if="isBranch"></i>
          </div>
        </div>
        
        <!-- 支行角色 -->
        <div 
          :class="['role-option', { active: isDivision }]"
          @click="switchRole('division')"
        >
          <div class="role-icon">
            <i class="fas fa-city"></i>
          </div>
          <div class="role-info">
            <div class="role-name">支行</div>
            <div class="role-desc">查看所有网点数据</div>
          </div>
          <div class="role-check">
            <i class="fas fa-check-circle" v-if="isDivision"></i>
          </div>
        </div>
        
        <!-- 网点角色 -->
        <div 
          :class="['role-option', { active: isOutlet }]"
          @click="switchRole('outlet')"
        >
          <div class="role-icon">
            <i class="fas fa-store-alt"></i>
          </div>
          <div class="role-info">
            <div class="role-name">网点</div>
            <div class="role-desc">查看本网点数据</div>
          </div>
          <div class="role-check">
            <i class="fas fa-check-circle" v-if="isOutlet"></i>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
  name: 'RoleSwitcher',
  data() {
    return {
      showSwitcher: false
    };
  },
  computed: {
    ...mapGetters('user', [
      'isBranch',
      'isDivision',
      'isOutlet'
    ])
  },
  methods: {
    toggleSwitcher() {
      this.showSwitcher = !this.showSwitcher;
    },
    switchRole(role) {
      // 调用store中的角色切换方法
      this.$store.dispatch('user/switchRole', role);
      this.showSwitcher = false;
      
      // 刷新数据
      this.$emit('role-changed', role);
      
      // 显示切换成功提示
      this.$message({
        message: `已切换到${this.getRoleName(role)}视角`,
        type: 'success',
        duration: 2000
      });
    },
    getRoleName(role) {
      switch(role) {
        case 'branch': return '分行';
        case 'division': return '支行';
        case 'outlet': return '网点';
        default: return '未知';
      }
    }
  }
};
</script>

<style scoped>
.role-switcher {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 1000;
}

.role-switcher-toggle {
  background-color: #409eff;
  color: white;
  padding: 10px 15px;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.role-switcher-toggle:hover {
  background-color: #66b1ff;
}

.role-switcher-panel {
  position: absolute;
  bottom: 50px;
  right: 0;
  width: 300px;
  background-color: white;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.role-switcher-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #eee;
}

.role-switcher-header h3 {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  color: #909399;
}

.role-options {
  padding: 10px;
}

.role-option {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  border-radius: 4px;
  cursor: pointer;
  margin-bottom: 5px;
  transition: all 0.3s;
}

.role-option:hover {
  background-color: #f5f7fa;
}

.role-option.active {
  background-color: #ecf5ff;
}

.role-icon {
  font-size: 22px;
  color: #409eff;
  margin-right: 15px;
  width: 24px;
  text-align: center;
}

.role-info {
  flex: 1;
}

.role-name {
  font-weight: bold;
  color: #333;
  margin-bottom: 3px;
}

.role-desc {
  font-size: 12px;
  color: #909399;
}

.role-check {
  color: #67c23a;
  font-size: 18px;
}
</style>