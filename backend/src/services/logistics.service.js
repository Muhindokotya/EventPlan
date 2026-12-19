function calculateLogistics(guestCount, eventType) {
  const G = Number(guestCount);

  const tablesRequired = Math.ceil(G / 8);
  const chairsRequired = Math.ceil(G * 1.05);
  const recommendedStaff = Math.ceil(G / 20);

  const equipmentSummary = {
    guests: G,
    tables_required: tablesRequired,
    chairs_required: chairsRequired,
    chair_buffer_percent: 5,
    recommended_staff: recommendedStaff,
  };

  const ddaySchedule = [
    { time: "07:00", task: "Ouverture de la salle et livraison du matériel" },
    { time: "09:00", task: `Installation de ${tablesRequired} tables et ${chairsRequired} chaises` },
    { time: "11:00", task: "Tests sonores, éclairage et mise en place traiteur" },
    { time: "13:00", task: `Briefing de l'équipe (${recommendedStaff} serveurs/agents)` },
    { time: "14:00", task: `Accueil des invités (${eventType})` },
    { time: "22:00", task: "Clôture et démontage du matériel" },
  ];

  return {
    tables_required: tablesRequired,
    chairs_required: chairsRequired,
    recommended_staff: recommendedStaff,
    equipment_summary: equipmentSummary,
    dday_schedule: ddaySchedule,
  };
}

module.exports = { calculateLogistics };