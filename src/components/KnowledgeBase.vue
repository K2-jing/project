<template>
  <div>
    <div class="knowledge-actions">
      <div class="search-filter-wrapper">
        <div class="search-box">
          <i class="icon icon-search search-icon"></i>
          <input
              type="text"
              placeholder="搜索文档、文献、产品..."
              v-model="searchQuery"
              @input="filterDocuments"
          >
        </div>

        <div class="filter-dropdown">
          <select v-model="selectedType" @change="filterDocuments">
            <option value="all">全部类型</option>
            <option value="临床研究文献">临床研究文献</option>
            <option value="专家共识与治疗指南">专家共识与治疗指南</option>
            <option value="产品说明书">产品说明书</option>
            <option value="医美医保报销政策">医美医保报销政策</option>
            <option value="医美量表">医美量表</option>
            <option value="案例库">案例库</option>
          </select>
        </div>
      </div>

      <button class="btn-light-blue" @click="showAddModal">
        <i class="icon icon-plus"></i>
        <span>新增文档</span>
      </button>
    </div>

    <div class="documents-list">
      <div
          v-for="doc in filteredDocuments"
          :key="doc.id"
          class="document-card"
          @click="openDocument(doc)"
      >
        <div class="document-header">
          <div>
            <div class="document-title">{{ doc.title }}</div>
            <!-- 修改点 2: 移除了类型标签的背景色样式 -->
            <div class="document-type">{{ doc.type }}</div>
          </div>
          <div class="document-actions">
            <button class="action-btn edit" @click.stop="showEditModal(doc)">
              <i class="icon icon-edit"></i>
            </button>
            <button class="action-btn delete" @click.stop="showDeleteModal(doc)">
              <i class="icon icon-delete"></i>
            </button>
          </div>
        </div>
        <div class="document-body">
          <p>{{ doc.description }}</p>
          <div class="document-meta">
            <span>更新日期: {{ doc.updateDate }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 新增/编辑文档模态框 -->
    <div v-if="showDocumentModal" class="modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">{{ isEditing ? '编辑文档' : '新增文档' }}</h3>
          <button class="modal-close" @click="closeModal">
            <i class="icon icon-close"></i>
          </button>
        </div>
        <div class="form-group">
          <label for="docTitle">文档标题</label>
          <input type="text" id="docTitle" class="form-control" v-model="currentDocument.title">
        </div>
        <div class="form-group">
          <label for="docType">文档类型</label>
          <select id="docType" class="form-control" v-model="currentDocument.type">
            <option value="临床研究文献">临床研究文献</option>
            <option value="专家共识与治疗指南">专家共识与治疗指南</option>
            <option value="产品说明书">产品说明书</option>
            <option value="医美医保报销政策">医美医保报销政策</option>
            <option value="医美量表">医美量表</option>
            <option value="案例库">案例库</option>
          </select>
        </div>
        <div class="form-group">
          <label for="docDescription">文档描述</label>
          <textarea id="docDescription" class="form-control" rows="4" v-model="currentDocument.description"></textarea>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeModal">取消</button>
          <button class="btn-light-blue" @click="saveDocument">{{ isEditing ? '保存修改' : '新增文档' }}</button>
        </div>
      </div>
    </div>

    <!-- 删除确认模态框 -->
    <div v-if="showDeleteConfirm" class="modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">确认删除</h3>
          <button class="modal-close" @click="closeDeleteModal">
            <i class="icon icon-close"></i>
          </button>
        </div>
        <p>确定要删除文档 "{{ documentToDelete.title }}" 吗？此操作不可恢复。</p>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeDeleteModal">取消</button>
          <button class="btn-danger" @click="confirmDelete">确认删除</button>
        </div>
      </div>
    </div>

    <!-- 文档查看模态框 -->
    <div v-if="showDocumentView" class="modal-overlay">
      <div class="modal" style="max-width: 800px;">
        <div class="modal-header">
          <h3 class="modal-title">{{ viewingDocument.title }}</h3>
          <button class="modal-close" @click="closeDocumentView">
            <i class="icon icon-close"></i>
          </button>
        </div>
        <div style="margin-bottom: 15px;">
          <!-- 修改点 2: 移除了查看模态框中类型标签的背景色样式 -->
          <span class="document-type">{{ viewingDocument.type }}</span>
          <span style="margin-left: 20px; color: #666; font-size: 14px;">更新日期: {{ viewingDocument.updateDate }}</span>
        </div>
        <div style="line-height: 1.6; max-height: 400px; overflow-y: auto;">
          <p>{{ viewingDocument.fullContent || viewingDocument.description }}</p>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeDocumentView">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'

export default {
  name: 'KnowledgeBase',
  setup() {
    const searchQuery = ref('')
    const selectedType = ref('all')

    const documents = ref([
      {
        id: 1,
        title: '2025年肉毒素临床应用最新指南',
        type: '专家共识与治疗指南',
        description: '本指南详细介绍了2025年肉毒素在面部年轻化、轮廓修饰及多汗症治疗中的最新临床应用规范和技术进展。',
        updateDate: '2025-03-15',
        fullContent: '2025年肉毒素临床应用最新指南\n\n随着医美技术的不断发展，肉毒素的应用范围和技术要求也在不断更新。本指南基于2024-2025年的最新临床研究和专家共识，为临床医生提供最新的肉毒素应用指导。\n\n一、适应症扩展\n1. 面部年轻化：除皱、提升\n2. 轮廓修饰：瘦脸、瘦肩、瘦腿\n3. 多汗症治疗：腋下、手掌、足底\n4. 面部不对称矫正\n\n二、注射技术更新\n1. 精准注射技术\n2. 微滴注射技术\n3. 分层注射技术\n\n三、安全注意事项\n1. 剂量控制\n2. 注射部位选择\n3. 并发症预防'
      },
      {
        id: 2,
        title: '新型透明质酸填充剂产品说明',
        type: '产品说明书',
        description: '详细介绍2025年最新上市的透明质酸填充剂的成分特性、适应症范围、注射技巧及术后护理要点。',
        updateDate: '2025-02-28',
        fullContent: '新型透明质酸填充剂产品说明\n\n产品名称：科宏臻颜透明质酸填充剂\n上市时间：2025年1月\n\n一、产品特性\n1. 高交联度，持久性更强\n2. 低肿胀率，恢复更快\n3. 自然质感，触感柔软\n\n二、适应症\n1. 面部填充：法令纹、苹果肌、太阳穴\n2. 轮廓塑形：隆鼻、隆下巴\n3. 嘴唇美化：丰唇、唇形调整\n\n三、注射技巧\n1. 线性注射法\n2. 扇形注射法\n3. 序列点状注射法\n\n四、术后护理\n1. 24小时内避免按压\n2. 一周内避免高温环境\n3. 定期复查评估效果'
      },
      {
        id: 3,
        title: '2024-2025面部年轻化技术研究进展',
        type: '临床研究文献',
        description: '综述2024-2025年度面部年轻化领域的最新技术突破、临床研究成果和治疗理念更新。',
        updateDate: '2025-04-10',
        fullContent: '2024-2025面部年轻化技术研究进展\n\n一、光电技术新突破\n1. 超脉冲激光技术\n2. 多频射频技术\n3. 精准超声技术\n\n二、再生医学进展\n1. 外泌体技术应用\n2. 干细胞疗法\n3. 基因编辑技术\n\n三、微创手术创新\n1. 内窥镜辅助技术\n2. 3D打印植入物\n3. 生物材料应用\n\n四、个性化治疗方案\n1. AI辅助诊断\n2. 基因检测指导\n3. 数字化模拟'
      }
    ])

    const filteredDocuments = ref([])
    const showDocumentModal = ref(false)
    const showDeleteConfirm = ref(false)
    const showDocumentView = ref(false)
    const isEditing = ref(false)
    const currentDocument = ref({
      id: null,
      title: '',
      type: '临床研究文献',
      description: '',
      updateDate: ''
    })
    const documentToDelete = ref(null)
    const viewingDocument = ref({})

    const filterDocuments = () => {
      filteredDocuments.value = documents.value.filter(doc => {
        const matchesSearch = !searchQuery.value ||
            doc.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
            doc.type.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
            doc.description.toLowerCase().includes(searchQuery.value.toLowerCase());

        const matchesType = selectedType.value === 'all' || doc.type === selectedType.value;

        return matchesSearch && matchesType;
      });
    }

    const showAddModal = () => {
      isEditing.value = false
      currentDocument.value = {
        id: null,
        title: '',
        type: '临床研究文献',
        description: '',
        updateDate: getCurrentDate()
      }
      showDocumentModal.value = true
    }

    const showEditModal = (doc) => {
      isEditing.value = true
      currentDocument.value = {...doc}
      showDocumentModal.value = true
    }

    const showDeleteModal = (doc) => {
      documentToDelete.value = doc
      showDeleteConfirm.value = true
    }

    const closeModal = () => {
      showDocumentModal.value = false
      currentDocument.value = {
        id: null,
        title: '',
        type: '临床研究文献',
        description: '',
        updateDate: ''
      }
    }

    const closeDeleteModal = () => {
      showDeleteConfirm.value = false
      documentToDelete.value = null
    }

    const closeDocumentView = () => {
      showDocumentView.value = false
      viewingDocument.value = {}
    }

    const saveDocument = () => {
      if (!currentDocument.value.title || !currentDocument.value.description) {
        alert('请填写完整的文档信息')
        return
      }

      if (isEditing.value) {
        const index = documents.value.findIndex(doc => doc.id === currentDocument.value.id)
        if (index !== -1) {
          documents.value[index] = {
            ...currentDocument.value,
            updateDate: getCurrentDate()
          }
        }
      } else {
        const newDoc = {
          ...currentDocument.value,
          id: generateId(),
          updateDate: getCurrentDate(),
          fullContent: currentDocument.value.description
        }
        documents.value.unshift(newDoc)
      }

      filterDocuments()
      closeModal()
      alert(isEditing.value ? '文档修改成功' : '文档新增成功')
    }

    const confirmDelete = () => {
      documents.value = documents.value.filter(doc => doc.id !== documentToDelete.value.id)
      filterDocuments()
      closeDeleteModal()
      alert('文档删除成功')
    }

    const openDocument = (doc) => {
      viewingDocument.value = {...doc}
      showDocumentView.value = true
    }

    const getCurrentDate = () => {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }

    const generateId = () => {
      return Math.max(...documents.value.map(doc => doc.id), 0) + 1
    }

    onMounted(() => {
      filterDocuments()
    })

    return {
      searchQuery,
      selectedType,
      documents,
      filteredDocuments,
      showDocumentModal,
      showDeleteConfirm,
      showDocumentView,
      isEditing,
      currentDocument,
      documentToDelete,
      viewingDocument,
      filterDocuments,
      showAddModal,
      showEditModal,
      showDeleteModal,
      closeModal,
      closeDeleteModal,
      closeDocumentView,
      saveDocument,
      confirmDelete,
      openDocument
    }
  }
}
</script>

<style scoped>
.knowledge-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 10px;
}

.search-filter-wrapper {
  display: flex;
  align-items: center;
  flex: 1;
  gap: 8px;
}

/* 修改点 1: 统一输入控件高度 */
.search-box, .filter-dropdown select, .btn-light-blue, .btn-secondary, .btn-danger {
  height: 40px;
  box-sizing: border-box;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
}

.search-box input {
  width: 100%;
  padding: 10px 10px 10px 35px;
  border: 1px solid #ccc;
  border-radius: 4px;
  height: 100%;
}

.search-icon {
  position: absolute;
  left: 10px;
  color: #999;
}

.filter-dropdown select {
  padding: 0 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  min-width: 120px;
}

/* 修改点 1: 调整按钮内边距和对齐方式 */
.btn-light-blue {
  padding: 0 20px;
  border: 1px solid #409EFF;
  background-color: #ECF5FF;
  color: #409EFF;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-light-blue:hover {
  background-color: #409EFF;
  color: white;
}

.btn-light-blue i {
  margin-right: 6px;
}

.documents-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.document-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 15px;
  cursor: pointer;
  transition: box-shadow 0.3s;
}

.document-card:hover {
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.document-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.document-title {
  font-weight: bold;
  margin-bottom: 5px;
}

/* 修改点 2: 删除了 .document-type 的背景色和内边距样式 */
.document-type {
  font-size: 12px;
  color: #666;
}

.document-actions {
  display: flex;
  gap: 5px;
}

.action-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  transition: color 0.2s;
}

.action-btn.edit:hover {
  color: #42b983;
}

.action-btn.delete:hover {
  color: #f56c6c;
}

.document-meta {
  font-size: 12px;
  color: #999;
  margin-top: 10px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.modal-header {
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-title {
  margin: 0;
  font-size: 18px;
}

.modal-close {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #999;
}

.form-group {
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
}

.form-control {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
}

.modal-footer {
  padding: 15px 20px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-secondary {
  padding: 0 16px;
  background: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-danger {
  padding: 0 16px;
  background: #f56c6c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}
</style>