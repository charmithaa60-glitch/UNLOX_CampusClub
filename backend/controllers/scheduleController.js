const supabase = require('../supabaseClient');
const { store, genId } = require('../memoryStore');

// GET all schedules
exports.getSchedules = async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase.from('schedules').select('*').order('day');
      if (error) throw error;
      return res.json(data);
    }
    res.json(store.schedules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST new schedule
exports.createSchedule = async (req, res) => {
  try {
    const { subject, day, time_start, time_end, location, professor, color } = req.body;
    if (supabase) {
      const { data, error } = await supabase.from('schedules').insert([{ subject, day, time_start, time_end, location, professor, color }]).select();
      if (error) throw error;
      return res.status(201).json(data[0]);
    }
    const item = { id: genId(), subject, day, time_start, time_end, location: location || '', professor: professor || '', color: color || '#6366F1' };
    store.schedules.push(item);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT update schedule
exports.updateSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    if (supabase) {
      const { data, error } = await supabase.from('schedules').update(req.body).eq('id', id).select();
      if (error) throw error;
      return res.json(data[0]);
    }
    const idx = store.schedules.findIndex(s => s.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    store.schedules[idx] = { ...store.schedules[idx], ...req.body };
    res.json(store.schedules[idx]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE schedule
exports.deleteSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    if (supabase) {
      const { error } = await supabase.from('schedules').delete().eq('id', id);
      if (error) throw error;
      return res.json({ success: true });
    }
    store.schedules = store.schedules.filter(s => s.id !== id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
