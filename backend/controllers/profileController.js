const supabase = require('../supabaseClient');
const { store } = require('../memoryStore');

exports.getProfile = async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase.from('profiles').select('*').limit(1).single();
      if (error) throw error;
      return res.json(data);
    }
    res.json(store.profiles[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, department, semester, email, whatsapp_number } = req.body;
    if (supabase) {
      const { data: existing } = await supabase.from('profiles').select('id').limit(1).single();
      const { data, error } = await supabase.from('profiles')
        .update({ name, department, semester, email, whatsapp_number, updated_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select();
      if (error) throw error;
      return res.json(data[0]);
    }
    store.profiles[0] = { ...store.profiles[0], name, department, semester, email, whatsapp_number };
    res.json(store.profiles[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
