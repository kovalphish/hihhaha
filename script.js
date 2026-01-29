document.addEventListener('DOMContentLoaded', function() {
    // Глобальная переменная для хранения всех данных
    let allItems = [];

    // Функция загрузки данных из API
    async function loadData(filters = {}) {
        try {
            // Показываем индикатор загрузки
            const container = document.getElementById('itemsContainer');
            container.innerHTML = '<p class="loading"><i class="fas fa-spinner fa-spin"></i> Загрузка данных...</p>';
            
            // Создаем параметры запроса
            const params = new URLSearchParams();
            if (filters.category) params.append('category', filters.category);
            if (filters.status) params.append('status', filters.status);
            if (filters.search) params.append('search', filters.search);
            
            const queryString = params.toString();
            const url = queryString ? `/api/items?${queryString}` : '/api/items';
            
            console.log('Запрос к:', url);
            
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            // Сохраняем все данные для фильтрации на клиенте (опционально)
            if (!queryString) {
                allItems = data;
            }
            
            displayItems(data);
            updateStats(data);
            
        } catch (error) {
            console.error('Ошибка загрузки данных:', error);
            
            // Fallback: пытаемся загрузить локальный JSON
            try {
                const response = await fetch('/data.json');
                if (response.ok) {
                    const data = await response.json();
                    allItems = data;
                    displayItems(data);
                    updateStats(data);
                } else {
                    throw new Error('Не удалось загрузить локальные данные');
                }
            } catch (fallbackError) {
                console.error('Ошибка загрузки локальных данных:', fallbackError);
                
                // Используем тестовые данные в крайнем случае
                loadTestData();
            }
        }
    }

    // Загрузка тестовых данных (для демо)
    function loadTestData() {
        const testItems = [
            {
                id: 1,
                name: "Паспорт гражданина РФ",
                description: "Красная обложка, серия 45 01 №123456",
                category: "Документы",
                location: "Парк Горького, лавочка у фонтана",
                date: "2024-03-15",
                status: "found",
                finderContact: "Иван Петров, тел. +7 (999) 123-45-67"
            },
            {
                id: 2,
                name: "Смартфон iPhone 13",
                description: "Черный, в силиконовом чехле с рисунком кота",
                category: "Электроника",
                location: "ТЦ 'Мега', кафе на 3 этаже",
                date: "2024-03-14",
                status: "found",
                finderContact: "Анна Сидорова, тел. +7 (999) 234-56-78"
            },
            {
                id: 3,
                name: "Ключи от квартиры",
                description: "Связка из 5 ключей, брелок в виде медведя",
                category: "Ключи",
                location: "Остановка 'Центральный рынок'",
                date: "2024-03-13",
                status: "returned",
                finderContact: "Найдено охраной, сдано в бюро"
            }
        ];
        
        allItems = testItems;
        displayItems(testItems);
        updateStats(testItems);
        
        // Показываем предупреждение
        const container = document.getElementById('itemsContainer');
        container.innerHTML = '<div class="alert"><i class="fas fa-exclamation-triangle"></i> Используются демонстрационные данные. Для загрузки реальных данных разместите data.json в папке public</div>' + container.innerHTML;
    }

    // Отображение предметов
    function displayItems(itemsToShow) {
        const container = document.getElementById('itemsContainer');
        
        if (!itemsToShow || itemsToShow.length === 0) {
            container.innerHTML = '<div class="no-items"><i class="fas fa-search"></i><h3>Ничего не найдено</h3><p>Попробуйте изменить параметры поиска</p></div>';
            return;
        }
        
        container.innerHTML = itemsToShow.map(item => `
            <div class="item-card ${item.status}">
                <div class="item-header">
                    <span class="item-id">№${item.id || '000'}</span>
                    <h3 class="item-name">${item.name || 'Без названия'}</h3>
                    <div class="item-date">
                        <i class="far fa-calendar"></i>
                        ${formatDate(item.date) || 'Дата неизвестна'}
                    </div>
                </div>
                <div class="item-body">
                    <div class="item-detail">
                        <i class="fas fa-info-circle"></i>
                        <span><strong>Описание:</strong> ${item.description || 'Нет описания'}</span>
                    </div>
                    <div class="item-detail">
                        <i class="fas fa-map-marker-alt"></i>
                        <span><strong>Место находки:</strong> ${item.location || 'Не указано'}</span>
                    </div>
                    <div class="item-detail">
                        <i class="fas fa-tag"></i>
                        <span><strong>Категория:</strong> ${item.category || 'Не указана'}</span>
                    </div>
                    ${item.finderContact ? `
                    <div class="item-detail">
                        <i class="fas fa-user"></i>
                        <span><strong>Нашедший:</strong> ${item.finderContact}</span>
                    </div>
                    ` : ''}
                    <div class="item-status status-${item.status}">
                        ${item.status === 'found' ? 
                            '<i class="fas fa-clock"></i> Ожидает возврата' : 
                            '<i class="fas fa-check-circle"></i> Возвращено владельцу'}
                    </div>
                </div>
                ${item.status === 'found' ? `
                <div class="item-actions">
                    <button class="claim-btn" onclick="claimItem(${item.id})">
                        <i class="fas fa-hand-paper"></i> Это моя вещь
                    </button>
                </div>
                ` : ''}
            </div>
        `).join('');
    }

    // Обновление статистики
    function updateStats(items) {
        const total = items.length;
        const found = items.filter(item => item.status === 'found').length;
        const returned = items.filter(item => item.status === 'returned').length;
        
        document.getElementById('totalItems').textContent = total;
        document.getElementById('awaitingReturn').textContent = found;
        document.getElementById('returnedItems').textContent = returned;
    }

    // Форматирование даты
    function formatDate(dateString) {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return dateString; // Если дата некорректна
            return date.toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        } catch (e) {
            return dateString;
        }
    }

    // Поиск и фильтрация (клиентская фильтрация)
    function filterItems() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const category = document.getElementById('categoryFilter').value;
        const status = document.getElementById('statusFilter').value;
        
        // Если нет данных, загружаем их
        if (allItems.length === 0) {
            loadData({
                search: searchTerm,
                category: category,
                status: status
            });
            return;
        }
        
        let filtered = [...allItems];
        
        if (searchTerm) {
            filtered = filtered.filter(item => 
                (item.name && item.name.toLowerCase().includes(searchTerm)) ||
                (item.description && item.description.toLowerCase().includes(searchTerm)) ||
                (item.location && item.location.toLowerCase().includes(searchTerm))
            );
        }
        
        if (category) {
            filtered = filtered.filter(item => item.category === category);
        }
        
        if (status) {
            filtered = filtered.filter(item => item.status === status);
        }
        
        displayItems(filtered);
        updateStats(filtered);
    }

    // Функция для отметки "Это моя вещь"
    window.claimItem = function(itemId) {
        if (confirm('Вы уверены, что это ваша вещь? Для подтверждения права собственности вам необходимо:\n\n1. Связаться с нами по телефону\n2. Прийти в офис\n3. Предъявить документы, удостоверяющие личность\n4. Описать детали предмета')) {
            alert(`Для получения вещи с ID: ${itemId} свяжитесь с нами по телефону +7 (495) 123-45-67 или придите по адресу: ул. Центральная, д. 10, офис 25`);
            
            // Здесь можно добавить отправку запроса на сервер
            // fetch(`/api/claim/${itemId}`, { method: 'POST' })
            //   .then(response => response.json())
            //   .then(data => {
            //       alert('Заявка на получение отправлена! Мы свяжемся с вами.');
            //   });
        }
    };

    // Обработка поиска при нажатии Enter
    function handleSearchKeyPress(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            filterItems();
        }
    }

    // Инициализация
    function init() {
        // Загружаем данные при запуске
        loadData();
        
        // Обработчики событий
        document.getElementById('searchBtn').addEventListener('click', filterItems);
        
        document.getElementById('resetBtn').addEventListener('click', function() {
            document.getElementById('searchInput').value = '';
            document.getElementById('categoryFilter').value = '';
            document.getElementById('statusFilter').value = '';
            loadData(); // Загружаем все данные
        });
        
        document.getElementById('searchInput').addEventListener('keyup', handleSearchKeyPress);
        
        document.getElementById('categoryFilter').addEventListener('change', function() {
            filterItems();
        });
        
        document.getElementById('statusFilter').addEventListener('change', function() {
            filterItems();
        });
        
        // Пример консольных сообщений для отладки
        console.log('Бюро находок запущено!');
        console.log('Для подключения данных:');
        console.log('1. Экспортируйте данные из Access в JSON');
        console.log('2. Сохраните как public/data.json');
        console.log('3. Или создайте API endpoint в папке api/');
    }

    init();
});