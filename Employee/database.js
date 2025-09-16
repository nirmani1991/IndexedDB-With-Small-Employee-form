/**
 * EmployeeDB -> 'employees' store, keyPath: 'id')
 */

(function(){
  let _dbPromise = null;

  function openDB(){
    if (_dbPromise) return _dbPromise;
    _dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        return reject(new Error('This browser does not support IndexedDB.'));
      }
      const request = indexedDB.open('EmployeeDB', 1);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('employees')) {
          db.createObjectStore('employees', { keyPath: 'id' });
        }
      };
      request.onsuccess = (e) => resolve(e.target.result);
      request.onerror = (e) => reject(e.target.error || e);
    });
    return _dbPromise;
  }

  async function saveEmployee(employee){
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('employees', 'readwrite');
      const store = tx.objectStore('employees');
      const req = store.put(employee); // put = add or update
      req.onsuccess = () => resolve(true);
      req.onerror = (e) => reject(e.target.error || e);
    });
  }

  async function getEmployeeById(id){
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('employees', 'readonly');
      const store = tx.objectStore('employees');
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = (e) => reject(e.target.error || e);
    });
  }

  async function getAllEmployees(){
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('employees', 'readonly');
        const store = tx.objectStore('employees');
        const req = store.getAll(); // fetch all records
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = (e) => reject(e.target.error || e);
      });
  }

  window.dbAPI = { openDB, saveEmployee, getEmployeeById, getAllEmployees };
})();