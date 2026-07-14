import { sequelize, Team, TeamMember } from '../models/index.js';
import * as pokeapi from '../services/pokeapi.service.js';
import { asyncHandler } from '../utils/async-handler.js';
import { HttpError } from '../utils/http-error.js';

/** GET /api/teams — lista los equipos del usuario autenticado. */
export const listTeams = asyncHandler(async (req, res) => {
  const teams = await Team.findAll({
    where: { userId: req.user.id },
    include: [{ association: 'teamMembers' }],
    order: [['created_at', 'DESC']],
  });
  res.json({ data: teams });
});

/** POST /api/teams — crea un equipo (valida miembros contra PokeAPI). */
export const createTeam = asyncHandler(async (req, res) => {
  const { name, pokemons } = req.body;

  if (!name || !name.trim()) {
    throw HttpError.badRequest('El campo "name" es obligatorio');
  }
  if (!Array.isArray(pokemons)) {
    throw HttpError.badRequest('El campo "pokemons" debe ser un arreglo');
  }
  if (pokemons.length === 0) {
    throw HttpError.unprocessable('El equipo debe tener al menos 1 miembro');
  }
  if (pokemons.length > 6) {
    throw HttpError.unprocessable('Un equipo admite máximo 6 miembros');
  }

  const members = [];
  for (const pokemon of pokemons) {
    const species = await pokeapi.assertSpeciesExists(pokemon);
    members.push({ pokemonId: species.id, pokemonName: species.name });
  }

  const pokemonIds = members.map((member) => member.pokemonId);
  if (new Set(pokemonIds).size !== pokemonIds.length) {
    throw HttpError.conflict('No se permiten pokémon duplicados en el mismo equipo');
  }

  const team = await sequelize.transaction(async (transaction) => {
    const createdTeam = await Team.create(
      { userId: req.user.id, name: name.trim() },
      { transaction },
    );
    await TeamMember.bulkCreate(
      members.map((member) => ({ ...member, teamId: createdTeam.id })),
      { transaction },
    );
    return createdTeam;
  });
  await team.reload({ include: [{ association: 'teamMembers' }] });

  res.status(201).json(team);
});

/** DELETE /api/teams/:id — elimina un equipo del usuario autenticado. */
export const deleteTeam = asyncHandler(async (req, res) => {
  const deleted = await Team.destroy({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!deleted) {
    throw HttpError.notFound('Equipo no encontrado');
  }
  res.status(204).send();
});

/** GET /api/teams/:id — obtiene un equipo del usuario autenticado. */
export const getTeam = asyncHandler(async (req, res) => {
  const team = await Team.findOne({
    where: { id: req.params.id, userId: req.user.id },
    include: [{ association: 'teamMembers' }],
  });
  if (!team) {
    throw HttpError.notFound('Equipo no encontrado');
  }
  res.json(team);
});