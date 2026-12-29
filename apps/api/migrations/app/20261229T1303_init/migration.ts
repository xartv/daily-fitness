#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/46a0739864b8ea8f330d6a45ff62809f08281adf47c83222aab1e369ff36ad41/contract';
import endContract from '../../snapshots/46a0739864b8ea8f330d6a45ff62809f08281adf47c83222aab1e369ff36ad41/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Exercise',
        columns: [
          col('equipment', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('muscleGroup', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('ownerId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('tracksWeight', 'bool', { notNull: true, codecRef: { codecId: 'pg/bool@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Exercise_equipment_check_d626e192',
            sql`"equipment" IN ('BARBELL', 'DUMBBELL', 'BODYWEIGHT', 'MACHINE')`,
          ),
          checkExpression(
            'Exercise_muscleGroup_check_cab7ae5b',
            sql`"muscleGroup" IN ('CHEST', 'BACK', 'LEGS', 'SHOULDERS', 'ARMS', 'CORE')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'RefreshToken',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expiresAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('revokedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('tokenHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'User',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('passwordHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Workout',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('order', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('title', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'WorkoutExercise',
        columns: [
          col('exerciseId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('order', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('workoutId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'WorkoutSet',
        columns: [
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('order', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('reps', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('weightKg', 'numeric(6,2)', {
            codecRef: { codecId: 'pg/numeric-bignumber@1', typeParams: { precision: 6, scale: 2 } },
          }),
          col('workoutExerciseId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'RefreshToken',
        constraint: 'RefreshToken_tokenHash_key',
        columns: ['tokenHash'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_email_key',
        columns: ['email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'WorkoutExercise',
        constraint: 'WorkoutExercise_workoutId_order_key',
        columns: ['workoutId', 'order'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'WorkoutSet',
        constraint: 'WorkoutSet_workoutExerciseId_order_key',
        columns: ['workoutExerciseId', 'order'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Exercise',
        index: 'Exercise_ownerId_idx_e2d0c1ef',
        columns: ['ownerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'RefreshToken',
        index: 'RefreshToken_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Workout',
        index: 'Workout_userId_date_idx_b0e9c250',
        columns: ['userId', 'date'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Workout',
        index: 'Workout_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'WorkoutExercise',
        index: 'WorkoutExercise_exerciseId_idx_3c45a784',
        columns: ['exerciseId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'WorkoutExercise',
        index: 'WorkoutExercise_workoutId_idx_7a4e5f00',
        columns: ['workoutId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'WorkoutSet',
        index: 'WorkoutSet_workoutExerciseId_idx_7dcac8bc',
        columns: ['workoutExerciseId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Exercise',
        foreignKey: {
          name: 'Exercise_ownerId_fkey',
          columns: ['ownerId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'RefreshToken',
        foreignKey: {
          name: 'RefreshToken_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Workout',
        foreignKey: {
          name: 'Workout_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WorkoutExercise',
        foreignKey: {
          name: 'WorkoutExercise_exerciseId_fkey',
          columns: ['exerciseId'],
          references: { schema: 'public', table: 'Exercise', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WorkoutExercise',
        foreignKey: {
          name: 'WorkoutExercise_workoutId_fkey',
          columns: ['workoutId'],
          references: { schema: 'public', table: 'Workout', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WorkoutSet',
        foreignKey: {
          name: 'WorkoutSet_workoutExerciseId_fkey',
          columns: ['workoutExerciseId'],
          references: { schema: 'public', table: 'WorkoutExercise', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
