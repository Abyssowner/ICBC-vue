import Vue from 'vue'
import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'
import DataManager from '@/views/DataManager.vue';

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/about',
    name: 'about',
    component: () => import(/* webpackChunkName: "about" */ '../views/AboutView.vue')
  },
  {
    path: '/excel-charts',
    name: 'excelCharts',
    component: () => import(/* webpackChunkName: "excel-charts" */ '../views/ExcelChartsView.vue')
  },
  {
    path: '/branch-comparison',
    name: 'branchComparison',
    component: () => import(/* webpackChunkName: "branch-comparison" */ '../views/BranchComparisonView.vue')
  },
  {
    path: '/private-banking',
    name: 'privateBanking',
    component: () => import(/* webpackChunkName: "private-banking" */ '../views/PrivateBankingAnalysisView.vue')
  },
  {
    path: '/banking-analysis-dashboard',
    name: 'BankingAnalysisDashboard',
    component: () => import('../views/BankingAnalysisDashboard.vue')
  },
  {
    path: '/key-customers',
    name: 'KeyCustomers',
    component: () => import('../views/KeyCustomersAnalysis.vue')
  },
  {
    path: '/venue-reservation',
    name: 'VenueCalendar',
    component: () => import('../views/VenueReservationCalendar.vue')
  },
  {
    path: '/dashboard-screen',
    name: 'DashboardScreen',
    component: () => import('../views/DashboardScreen.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/room-booking',
    name: 'RoomBooking',
    component: () => import('@/views/RoomBooking.vue')
  },
  {
    path: '/admin/data',
    name: 'DataManager',
    component: DataManager,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/tools',
    name: 'AdminTools',
    component: () => import('../views/AdminTools.vue'),
    meta: { requiresAuth: true }
  },
  // 可以添加新路由
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

export default router