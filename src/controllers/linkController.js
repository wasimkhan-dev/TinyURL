const Link = require('../models/Link');
const { nanoid } = require('nanoid');

// Helper to validate URL
const isValidUrl = (string) => {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
};

// @desc    Create new link
// @route   POST /api/links
exports.createLink = async (req, res) => {
  try {
    const { target_url, custom_code } = req.body;

    if (!target_url || !isValidUrl(target_url)) {
      return res.status(400).json({ error: 'Invalid URL' });
    }

    let code = custom_code;

    if (code) {
      // Validate custom code format
      if (!/^[A-Za-z0-9]{6,8}$/.test(code)) {
        return res.status(400).json({ error: 'Code must be 6-8 alphanumeric characters' });
      }
      // Check for duplicate
      const existingLink = await Link.findOne({ code });
      if (existingLink) {
        return res.status(409).json({ error: 'Code already in use' });
      }
    } else {
      // Generate random code
      let isUnique = false;
      while (!isUnique) {
        code = nanoid(6); // Default to 6 chars
        const existing = await Link.findOne({ code });
        if (!existing) isUnique = true;
      }
    }

    const link = await Link.create({
      code,
      target_url
    });

    res.status(201).json(link);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get all links
// @route   GET /api/links
exports.getLinks = async (req, res) => {
  try {
    const links = await Link.find({ deleted: false }).sort({ created_at: -1 });
    res.json(links);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get single link stats
// @route   GET /api/links/:code
exports.getLinkStats = async (req, res) => {
  try {
    const link = await Link.findOne({ code: req.params.code });

    if (!link || link.deleted) {
      return res.status(404).json({ error: 'Link not found' });
    }

    res.json(link);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Delete link (soft delete)
// @route   DELETE /api/links/:code
exports.deleteLink = async (req, res) => {
  try {
    const link = await Link.findOne({ code: req.params.code });

    if (!link || link.deleted) {
      return res.status(404).json({ error: 'Link not found' });
    }

    link.deleted = true;
    await link.save();

    res.json({ message: 'Link deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Redirect to target URL
// @route   GET /:code
exports.redirectLink = async (req, res) => {
  try {
    const link = await Link.findOne({ code: req.params.code });

    if (!link || link.deleted) {
      return res.status(404).sendFile('404.html', { root: './src/views' });
    }

    link.total_clicks++;
    link.last_clicked_at = Date.now();
    await link.save();

    res.redirect(link.target_url);
  } catch (error) {
    console.error(error);
    res.status(500).sendFile('500.html', { root: './src/views' });
  }
};
