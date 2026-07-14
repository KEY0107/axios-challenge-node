import { DataTypes, Model } from 'sequelize';

export class TeamMember extends Model {}

export function initTeamMemberModel(sequelize) {
  TeamMember.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      pokemonId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      pokemonName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'TeamMember',
      tableName: 'team_members',
      indexes: [{ unique: true, fields: ['team_id', 'pokemon_id'] }],
    },
  );

  return TeamMember;
}
