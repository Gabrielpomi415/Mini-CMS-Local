document.addEventListener('DOMContentLoaded', () => {

// --- DOM Elements ---
const postTitleInput = document.getElementById('post-title');
const postContentInput = document.getElementById('post-content');
const postCategorySelect = document.getElementById('post-category');
const publishPostBtn = document.getElementById('publish-post-btn');
const newCategoryNameInput = document.getElementById('new-category-name');
const addCategoryBtn = document.getElementById('add-category-btn');
const categoriesListUl = document.getElementById('categories-list');
const filterCategorySelect = document.getElementById('filter-category');
const postsListDiv = document.getElementById('posts-list');
const messageBox = document.getElementById('message-box');
const messageText = document.getElementById('message-text');
const closeMessageBtn = document.getElementById('close-message-btn');

let categories = [];
let posts = [];

/**
 * @returns {string} A unique post ID.
 */
function generatePostId() {
    return `post-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

/**
 * @returns {string} A unique category ID.
 */
function generateCategoryId() {
    return `cat-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

/**
 * @param {string} message - The message to display.
 */
function showMessage(message) {
    messageText.textContent = message;
    messageBox.style.display = 'flex';
}

function hideMessage() {
    messageBox.style.display = 'none';
}

function renderCategories() {
    categoriesListUl.innerHTML = ''; // Clear existing list
    postCategorySelect.innerHTML = '<option value="">Selecione uma categoria</option>'; // Clear post category
    filterCategorySelect.innerHTML = '<option value="all">Todas as Categorias</option>'; // Clear filter categories

    if (categories.length === 0) {
        const emptyMessage = document.createElement('li');
        emptyMessage.classList.add('empty-message');
        emptyMessage.textContent = 'Nenhuma categoria adicionada.';
        categoriesListUl.appendChild(emptyMessage);
    } else {
        categories.forEach(category => {
            // Render in categories list
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="category-name">${category.name}</span>
                <button class="delete-category-btn" data-category-id="${category.id}">Remover</button>
            `;
            categoriesListUl.appendChild(li);

            const optionPost = document.createElement('option');
            optionPost.value = category.id;
            optionPost.textContent = category.name;
            postCategorySelect.appendChild(optionPost);

            const optionFilter = document.createElement('option');
            optionFilter.value = category.id;
            optionFilter.textContent = category.name;
            filterCategorySelect.appendChild(optionFilter);
        });
    }
}

function renderPosts() {
    postsListDiv.innerHTML = ''; // Clear existing posts
    const selectedCategoryId = filterCategorySelect.value;
    const filteredPosts = selectedCategoryId === 'all'
        ? posts
        : posts.filter(post => post.category === selectedCategoryId);

    if (filteredPosts.length === 0) {
        const emptyMessage = document.createElement('p');
        emptyMessage.classList.add('empty-message');
        emptyMessage.textContent = 'Nenhuma publicação encontrada para esta categoria.';
        postsListDiv.appendChild(emptyMessage);
        return;
    }

    filteredPosts.forEach(post => {
        const postCard = document.createElement('div');
        postCard.classList.add('post-card');
        postCard.dataset.postId = post.id;

        const categoryName = categories.find(cat => cat.id === post.category)?.name || 'Sem Categoria';
        const formattedDate = new Date(post.date).toLocaleDateString('pt-BR', {
            year: 'numeric', month: 'long', day: 'numeric'
        });

        postCard.innerHTML = `
            <h3>${post.title}</h3>
            <p class="post-meta">Categoria: ${categoryName} | Publicado em: ${formattedDate}</p>
            <p class="post-content-preview">${post.content}</p>
            <div class="post-actions">
                <button class="action-button edit-post-btn" data-post-id="${post.id}">Editar</button>
                <button class="action-button delete-post-btn" data-post-id="${post.id}">Excluir</button>
            </div>
        `;
        postsListDiv.appendChild(postCard);
    });
}

function saveData() {
    localStorage.setItem('miniCmsCategories', JSON.stringify(categories));
    localStorage.setItem('miniCmsPosts', JSON.stringify(posts));
}

function loadData() {
    const savedCategories = localStorage.getItem('miniCmsCategories');
    const savedPosts = localStorage.getItem('miniCmsPosts');
    if (savedCategories) {
        categories = JSON.parse(savedCategories);
    }
    if (savedPosts) {
        posts = JSON.parse(savedPosts);
    }
}

function handleAddCategory() {
    const name = newCategoryNameInput.value.trim();
    if (!name) {
        showMessage('Por favor, insira um nome para a categoria.');
        return;
    }

    if (categories.some(cat => cat.name.toLowerCase() === name.toLowerCase())) {
        showMessage('Esta categoria já existe!');
        return;
    }

    const newCategory = { id: generateCategoryId(), name: name };
    categories.push(newCategory);
    saveData();
    renderCategories();
    newCategoryNameInput.value = '';
    showMessage(`Categoria "${name}" adicionada!`);
}

/**
 * @param {string} categoryId - The ID of the category to delete.
 */
function handleDeleteCategory(categoryId) {
    if (confirm('Tem certeza que deseja remover esta categoria? Todas as publicações associadas a ela ficarão sem categoria.')) {
        categories = categories.filter(cat => cat.id !== categoryId);
        posts.forEach(post => {
            if (post.category === categoryId) {
                post.category = ''; // Set to empty string or a default
            }
        });
        saveData();
        renderCategories(); // Re-render categories dropdowns
        renderPosts(); // Re-render posts to reflect category changes
        showMessage('Categoria removida com sucesso!');
    }
}
function handlePublishPost() {
    const title = postTitleInput.value.trim();
    const content = postContentTextarea.value.trim();
    const categoryId = postCategorySelect.value;

    if (!title || !content) {
      showMessage('Por favor, preencha o título e o conteúdo da publicação.');
      return;
    }

    if (!categoryId) {
      showMessage('Por favor, selecione uma categoria para a publicação.');
      return;
    }

    const postId = publishPostBtn.dataset.editingPostId;

    if (postId) {
      // Editing existing post
      const postIndex = posts.findIndex(p => p.id === postId);
      if (postIndex !== -1) {
        posts[postIndex].title = title;
        posts[postIndex].content = content;
        posts[postIndex].category = categoryId;
        showMessage('Publicação atualizada com sucesso!');
      }
      publishPostBtn.textContent = 'Publicar'; // Reset button text
      delete publishPostBtn.dataset.editingPostId; // Remove editing flag
    } else {
      const newPost = {
        id: generatePostId(),
        title: title,
        content: content,
        category: categoryId,
        date: new Date().toISOString() // Store date as ISO string
      };
      posts.unshift(newPost); // Add to the beginning of the array
      showMessage('Publicação criada com sucesso!');
    }

    saveData();
    renderPosts(); // Re-render posts list
    postTitleInput.value = ''; // Clear form
    postContentTextarea.value = '';
    postCategorySelect.value = '';
  }

  /**
   * @param {string} postId - The ID of the post to edit.
   */
  function handleEditPost(postId) {
    const postToEdit = posts.find(post => post.id === postId);
    if (postToEdit) {
      postTitleInput.value = postToEdit.title;
      postContentTextarea.value = postToEdit.content;
      postCategorySelect.value = postToEdit.category;
      publishPostBtn.textContent = 'Atualizar Publicação';
      publishPostBtn.dataset.editingPostId = postId; // Store ID of post being edited
      window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to top
    }
  }

  /**
   * @param {string} postId - The ID of the post to delete.
   */
  function handleDeletePost(postId) {
    if (confirm('Tem certeza que deseja excluir esta publicação?')) {
      posts = posts.filter(post => post.id !== postId);
      saveData();
      renderPosts();
      showMessage('Publicação excluída com sucesso!');
    }
  }

  addCategoryBtn.addEventListener('click', handleAddCategory);
  publishPostBtn.addEventListener('click', handlePublishPost);
  filterCategorySelect.addEventListener('change', renderPosts); // Re-render posts
  categoriesListUl.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-category-btn')) {
      const categoryId = e.target.dataset.categoryId;
      handleDeleteCategory(categoryId);
    }
  });

  postsListDiv.addEventListener('click', (e) => {
    if (e.target.classList.contains('edit-post-btn')) {
      const postId = e.target.dataset.postId;
      handleEditPost(postId);
    } else if (e.target.classList.contains('delete-post-btn')) {
      const postId = e.target.dataset.postId;
      handleDeletePost(postId);
    }
  });

  closeMessageBtn.addEventListener('click', hideMessage);
  messageBox.addEventListener('click', (e) => {
    if (e.target === messageBox) {
      hideMessage();
    }
  });

  loadData(); // Load any saved data
  renderCategories(); // Render categories first to populate selects
  renderPosts(); // Then render posts
}); // End of DOMContentLoaded
