const supabase = require('../supabaseClient');
const { store, genId } = require('../memoryStore');

exports.getEvents = async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase.from('events').select('*').order('date');
      if (error) throw error;
      return res.json(data);
    }
    res.json(store.events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createEvent = async (req, res) => {
  try {
    const { name, date, time, location, description } = req.body;
    if (supabase) {
      const { data, error } = await supabase.from('events').insert([{ name, date, time, location, description }]).select();
      if (error) throw error;
      return res.status(201).json(data[0]);
    }
    const item = { id: genId(), name, date, time: time || '', location: location || '', description: description || '' };
    store.events.push(item);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    if (supabase) {
      const { error } = await supabase.from('events').delete().eq('id', id);
      if (error) throw error;
      return res.json({ success: true });
    }
    store.events = store.events.filter(e => e.id !== id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
