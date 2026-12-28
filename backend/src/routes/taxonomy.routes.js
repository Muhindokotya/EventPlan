const express = require("express");
const router = express.Router();
const { pool } = require("../config/db");
const { requireAuth, requireRole } = require("../middleware/auth");

function adminOnly(req, res, next) {
  if (req.user?.role !== "ADMIN") return res.status(403).json({ error: "Accès administrateur requis." });
  next();
}

router.get("/categories", async (_req, res) => {
  try {
    const { rows } = await pool.query("SELECT id,name,description FROM categories WHERE is_active=TRUE ORDER BY name");
    res.json({ count: rows.length, categories: rows });
  } catch (err) { console.error(err); res.status(500).json({ error: "Erreur chargement catégories." }); }
});
router.post("/categories", requireAuth, adminOnly, async (req,res) => {
  const name=String(req.body.name||"").trim();
  const description=String(req.body.description||"").trim()||null;
  if(!name) return res.status(400).json({error:"Nom de catégorie obligatoire."});
  try {
    const {rows}=await pool.query("INSERT INTO categories(name,description) VALUES($1,$2) RETURNING *",[name,description]);
    res.status(201).json({category:rows[0]});
  } catch(err) { res.status(err.code==="23505"?409:500).json({error:err.code==="23505"?"Cette catégorie existe déjà.":"Création impossible."}); }
});
router.patch("/categories/:id", requireAuth, adminOnly, async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isInteger(id)||id<1||typeof req.body.is_active!=="boolean") return res.status(400).json({error:"Paramètres invalides."});
  try { const {rows}=await pool.query("UPDATE categories SET is_active=$1 WHERE id=$2 RETURNING *",[req.body.is_active,id]); if(!rows.length)return res.status(404).json({error:"Catégorie introuvable."}); res.json({category:rows[0]}); }
  catch(err){res.status(500).json({error:"Mise à jour impossible."});}
});
router.get("/tiers", async(_req,res)=>{
  try { const {rows}=await pool.query("SELECT id,name,rank_order FROM tiers WHERE is_active=TRUE ORDER BY rank_order"); res.json({count:rows.length,tiers:rows}); }
  catch(err){console.error(err);res.status(500).json({error:"Erreur chargement niveaux."});}
});
router.post("/tiers",requireAuth,adminOnly,async(req,res)=>{
  const name=String(req.body.name||"").trim().toUpperCase(), rank=Number(req.body.rank_order);
  if(!name||!Number.isInteger(rank)||rank<1)return res.status(400).json({error:"Nom et rang valides obligatoires."});
  try { const {rows}=await pool.query("INSERT INTO tiers(name,rank_order) VALUES($1,$2) RETURNING *",[name,rank]);res.status(201).json({tier:rows[0]});}
  catch(err){res.status(err.code==="23505"?409:500).json({error:err.code==="23505"?"Nom ou rang déjà utilisé.":"Création impossible."});}
});
router.patch("/tiers/:id",requireAuth,adminOnly,async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isInteger(id)||id<1||typeof req.body.is_active!=="boolean")return res.status(400).json({error:"Paramètres invalides."});
  try{const {rows}=await pool.query("UPDATE tiers SET is_active=$1 WHERE id=$2 RETURNING *",[req.body.is_active,id]);if(!rows.length)return res.status(404).json({error:"Niveau introuvable."});res.json({tier:rows[0]});}
  catch(err){res.status(500).json({error:"Mise à jour impossible."});}
});
module.exports=router;
