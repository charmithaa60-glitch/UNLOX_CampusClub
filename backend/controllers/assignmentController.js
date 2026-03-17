const supabase = require('../supabaseClient');
const { store, genId } = require('../memoryStore');

exports.getAssignments = async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase.from('assignments').select('*').order('due_date');
      if (error) throw error;
      return res.json(data);
    }
    res.json(store.assignments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createAssignment = async (req, res) => {
  try {
    const { course, title, due_date, priority, status } = req.body;
    if (supabase) {
      const { data, error } = await supabase.from('assignments').insert([{ course, title, due_date, priority, status }]).select();
      if (error) throw error;
      return res.status(201).json(data[0]);
    }
    const item = { id: genId(), course, title, due_date, priority: priority || 'Medium', status: status || 'Pending' };
    store.assignments.push(item);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    if (supabase) {
      const { data, error } = await supabase.from('assignments').update(req.body).eq('id', id).select();
      if (error) throw error;
      return res.json(data[0]);
    }
    const idx = store.assignments.findIndex(a => a.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    store.assignments[idx] = { ...store.assignments[idx], ...req.body };
    res.json(store.assignments[idx]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    if (supabase) {
      const { error } = await supabase.from('assignments').delete().eq('id', id);
      if (error) throw error;
      return res.json({ success: true });
    }
    store.assignments = store.assignments.filter(a => a.id !== id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
