<template>
  <div id="app">
    <!-- 侧边导航栏 -->
    <nav class="sidebar-nav">
      <div class="logo">
        <img src="./assets/logo.png" alt="Logo" />
        <span>银行数据分析平台</span>
      </div>
      <div class="nav-links">
        <router-link to="/" class="nav-item">
          <i class="fas fa-home"></i>
          <span>首页</span>
        </router-link>
        <router-link to="/excel-charts" class="nav-item">
          <i class="fas fa-chart-line"></i>
          <span>Excel图表分析</span>
        </router-link>
        <router-link to="/branch-comparison" class="nav-item">
          <i class="fas fa-balance-scale"></i>
          <span>支行绩效对比</span>
        </router-link>
        <router-link to="/private-banking" class="nav-item">
          <i class="fas fa-user-tie"></i>
          <span>私银客户发展</span>
        </router-link>
        <router-link to="/banking-analysis-dashboard" class="nav-item">
          <i class="fas fa-chart-bar"></i>
          <span>综合业务分析</span>
        </router-link>
        <router-link to="/key-customers" class="nav-item">
          <i class="fas fa-users"></i>
          <span>重点客户分析</span>
        </router-link>
        <router-link to="/venue-reservation" class="nav-item">
          <i class="fas fa-calendar-alt"></i>
          <span>场地预约日历</span>
        </router-link>
        <router-link to="/about" class="nav-item">
          <i class="fas fa-info-circle"></i>
          <span>大屏展示入口</span>
        </router-link>
        <router-link to="/admin/tools" class="nav-item">
          <i class="fas fa-tools"></i>
          <span>管理工具</span>
        </router-link>
        <router-link to="/admin/data" class="nav-item">
          <i class="fas fa-database"></i>
          <span>数据初始化</span>
        </router-link>
         <!-- 在这里添加新的侧边栏导航 -->
      </div>
    </nav>
    
    <!-- 主内容区域 -->
    <div class="main-content">
      <router-view/>
    </div>
  </div>
</template>

<script>
export default {
  name: 'App',
  mounted() {
    // 直接修改document元素样式
    document.documentElement.style.backgroundColor = '#030812';
    document.body.style.backgroundColor = '#030812';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.minHeight = '100vh';
    document.body.style.color = '#ffffff';
  }
}
</script>

<style>
/* 基础样式重置 */
/* body, html {
  margin: 0;
  padding: 0;
  height: 100%;
} */
html, body, #app {
  margin: 0 !important;
  padding: 0 !important;
  background-color: #030812 !important;
  color: #030812 !important;
  min-height: 100vh !important;
  overflow-x: hidden !important;
}

#app {
  font-family: 'Microsoft YaHei', Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  height: 100vh;
  display: flex;
  flex-direction: row; /* 改为水平方向的flex布局 */
}

/* 侧边导航样式 */
.sidebar-nav {
  width: 250px;
  background-color: #2c3e50;
  color: white;
  height: 100vh;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 5px rgba(0,0,0,0.1);
  overflow-y: auto; /* 允许导航栏滚动 */
}

.logo {
  padding: 20px 15px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.logo img {
  height: 40px;
  margin-right: 10px;
}

.logo span {
  font-size: 16px;
  font-weight: bold;
  white-space: nowrap;
}

.nav-links {
  display: flex;
  flex-direction: column;
  margin-top: 20px;
}

.nav-item {
  color: #fff;
  text-decoration: none;
  padding: 15px 20px;
  display: flex;
  align-items: center;
  transition: all 0.3s;
  border-left: 3px solid transparent;
}

.nav-item i {
  margin-right: 10px;
  width: 20px;
  text-align: center;
  font-size: 18px;
}

.nav-item:hover {
  background-color: rgba(255,255,255,0.1);
}

.router-link-active {
  background-color: rgba(255,255,255,0.1);
  border-left: 3px solid #42b983;
  font-weight: bold;
}

/* 主内容区域样式 */
.main-content {
  flex: 1;
  overflow: auto;
  padding: 20px;
  background-color: #f5f7fa;
}
/* 大屏模式样式 */
.dashboard-mode .sidebar,
.dashboard-mode .main-header,
.dashboard-mode .main-footer,
.dashboard-mode .nav-tabs,
.dashboard-mode .page-header,
.dashboard-mode .breadcrumbs,
.dashboard-mode .control-panel {
  display: none !important;
}

.dashboard-mode .main-container {
  padding: 0 !important;
  margin: 0 !important;
  width: 100% !important;
  max-width: 100% !important;
}

.dashboard-mode .main-content {
  padding: 0 !important;
  margin: 0 !important;
  width: 100% !important;
  height: 100vh !important;
  overflow: hidden !important;
}

/* 增大字体和元素大小，适合远距离观看 */
.dashboard-mode {
  font-size: 16px !important;
}

.dashboard-mode h1 {
  font-size: 28px !important;
}

.dashboard-mode h2 {
  font-size: 24px !important;
}

.dashboard-mode .chart-container {
  height: 400px !important;
}

.dashboard-mode .table th,
.dashboard-mode .table td {
  font-size: 16px !important;
  padding: 12px !important;
}
/* 响应式设计 */
@media (max-width: 768px) {
  #app {
    flex-direction: column;
  }
  
  .sidebar-nav {
    width: 100%;
    height: auto;
    position: relative;
  }
  
  .logo {
    padding: 10px 15px;
  }
  
  .nav-links {
    flex-direction: row;
    overflow-x: auto;
    margin-top: 0;
  }
  
  .nav-item {
    padding: 10px 15px;
    border-left: none;
    border-bottom: 3px solid transparent;
    white-space: nowrap;
  }
  
  .router-link-active {
    border-left: none;
    border-bottom: 3px solid #42b983;
  }
}
</style>