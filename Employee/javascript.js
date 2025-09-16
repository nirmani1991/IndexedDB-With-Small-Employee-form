(function(){
  const $ = (sel) => document.querySelector(sel);

  function setStatus(msg, type){
    const el = $('#status');
    el.textContent = msg || '';
    el.classList.remove('ok','err');
    if (type) el.classList.add(type);
  }

  function readForm(){
    const idVal = $('#id').value.trim();
    const nic = $('#nic').value.trim();
    const fname = $('#fname').value.trim();
    const lname = $('#lname').value.trim();
    const ageVal = $('#age').value.trim();
    const address = $('#address').value.trim();
    const birthdate = $('#birthdate').value;

    const id = Number(idVal);
    const age = Number(ageVal);

    if (!idVal || Number.isNaN(id)) throw new Error('Please enter a valid numeric ID.');
    
    // Validate NIC (old: 9 digits + V/X, new: 12 digits)
    const oldNicPattern = /^[0-9]{9}[VXvx]$/;   // e.g., 123456789V
    const newNicPattern = /^[0-9]{12}$/;        // e.g., 200012345678
    if (!nic || (!oldNicPattern.test(nic) && !newNicPattern.test(nic))) {
        throw new Error('Please enter a valid NIC number (Old NIC: 9 digits + V/X, New NIC: 12 digits).');
    }

    if (!fname) throw new Error('First Name is required.');
    if (!lname) throw new Error('Last Name is required.');
    if (!ageVal || Number.isNaN(age) || age < 0) throw new Error('Please enter a valid age.');
    if (!birthdate) throw new Error('Birthdate is required.');

    return { id, nic, fname, lname, age, address, birthdate };
  }

  async function handleSave(){
    try{
      const employee = readForm();
      await dbAPI.saveEmployee(employee);
      setStatus('Data saved successfully (inserted/updated).', 'ok');
    }catch(err){
      console.error(err);
      setStatus('Error: ' + (err.message || 'Failed to save.'), 'err');
    }
  }

  async function handleLoadById(){
    try{
      const idVal = $('#id').value.trim();
      const id = Number(idVal);
      if (!idVal || Number.isNaN(id)) return; // do nothing
      const rec = await dbAPI.getEmployeeById(id);
      if (rec){
        $('#nic').value = rec.nic || '';
        $('#fname').value = rec.fname || '';
        $('#lname').value = rec.lname || '';
        $('#age').value = rec.age ?? '';
        $('#address').value = rec.address || '';
        $('#birthdate').value = rec.birthdate || '';
        setStatus('Record loaded for ID ' + id + '.', 'ok');
      }else{
        setStatus('No record found for ID ' + id + '.', 'err');
      }
    }catch(err){
      console.error(err);
      setStatus('Error: ' + (err.message || 'Failed to load.'), 'err');
    }
  }

  function handleReset(){
    setStatus('Form cleared.', 'ok');
  }

  // ---------------- Sidebar Feature ----------------
  async function loadSidebarList(){
    const listDiv = $('#employeeList');
    listDiv.innerHTML = ''; // clear existing

    try{
      const employees = await dbAPI.getAllEmployees();
      employees.forEach(emp => {
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'employeeRadio';
        radio.value = emp.id;
        radio.id = 'emp_' + emp.id;
        radio.checked = (emp.id === Number($('#id').value)); // check if current ID
        radio.addEventListener('click', () => loadEmployeeToForm(emp.id));

        const label = document.createElement('label');
        label.htmlFor = radio.id;
        label.textContent = emp.id;

        const br = document.createElement('br');

        listDiv.appendChild(radio);
        listDiv.appendChild(label);
        listDiv.appendChild(br);
      });
    }catch(err){
      console.error('Error loading sidebar list:', err);
    }
  }

  async function loadEmployeeToForm(id){
    try{
      const rec = await dbAPI.getEmployeeById(Number(id));
      if (rec){
        $('#id').value = rec.id;
        $('#nic').value = rec.nic || '';
        $('#fname').value = rec.fname || '';
        $('#lname').value = rec.lname || '';
        $('#age').value = rec.age ?? '';
        $('#address').value = rec.address || '';
        $('#birthdate').value = rec.birthdate || '';
        setStatus('Record loaded for ID ' + id + '.', 'ok');
      }
    }catch(err){
      console.error(err);
      setStatus('Failed to load employee.', 'err');
    }
  }


     // ---------------- Initialization ----------------
  document.addEventListener('DOMContentLoaded', async () => {
    // Ensure DB is ready
    try{
      await dbAPI.openDB();
      setStatus('Database ready.', 'ok');
      // Load sidebar list immediately
      await loadSidebarList();
    }catch(err){
      console.error(err);
      setStatus('IndexedDB not available in this browser.', 'err');
    }

    $('#saveBtn').addEventListener('click', async () => {
        await handleSave();
        await loadSidebarList(); // Refresh sidebar after saving
    });
    $('#resetBtn').addEventListener('click', handleReset);

    // Load on Enter in ID field
    $('#id').addEventListener('keydown', (e) => {
      if (e.key === 'Enter'){
        e.preventDefault();
        handleLoadById();
      }
    });
  });
})();
