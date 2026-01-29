// api/items.js
import itemsData from '../public/data.json';

export default function handler(req, res) {
  const { category, status, search } = req.query;
  
  let filteredData = [...itemsData];
  
  // Фильтрация по категории
  if (category) {
    filteredData = filteredData.filter(item => 
      item.category === category
    );
  }
  
  // Фильтрация по статусу
  if (status) {
    filteredData = filteredData.filter(item => 
      item.status === status
    );
  }
  
  // Поиск по тексту
  if (search) {
    const searchLower = search.toLowerCase();
    filteredData = filteredData.filter(item => 
      item.name.toLowerCase().includes(searchLower) ||
      item.description.toLowerCase().includes(searchLower) ||
      item.location.toLowerCase().includes(searchLower)
    );
  }
  
  res.status(200).json(filteredData);
}