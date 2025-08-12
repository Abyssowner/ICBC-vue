// store/modules/user.js
const state = {
  role: 'branch', // 默认分行角色: 'branch', 'division', 'outlet'
  specialPermissions: {
    viewAnalytics: true
  }
};

const getters = {
  isBranch: state => state.role === 'branch',
  isDivision: state => state.role === 'division',
  isOutlet: state => state.role === 'outlet',
  currentRoleName: state => {
    switch(state.role) {
      case 'branch': return '分行';
      case 'division': return '支行';
      case 'outlet': return '网点';
      default: return '未知';
    }
  },
  roleLevel: state => {
    // 角色级别: 1 = 分行, 2 = 支行, 3 = 网点
    switch(state.role) {
      case 'branch': return 1;
      case 'division': return 2;
      case 'outlet': return 3;
      default: return 0;
    }
  }
};

const mutations = {
  SET_ROLE(state, role) {
    // 确保只能设置有效的角色
    if (['branch', 'division', 'outlet'].includes(role)) {
      state.role = role;
    }
  }
};

const actions = {
  switchRole({ commit }, role) {
    commit('SET_ROLE', role);
  }
};

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
};