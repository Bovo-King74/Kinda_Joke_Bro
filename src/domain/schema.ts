import { z } from 'zod';
export const heroIds = ['orfeo', 'matteo', 'giovanni'] as const;
export const roomIds = ['living', 'entrance', 'kitchen', 'stairs', 'pleasure_hall', 'pleasure', 'bath1', 'bath2', 'bath3', 'bath4', 'secret', 'storage', 'night_hall', 'bed1', 'bed2'] as const;
export const flags = ['door_seen', 'intro_done', 'tutorial_done', 'ori_active', 'dishes_done', 'demo_done', 'photo_taken', 'spirit_done', 'jb_active', 'jb_done', 'rebecca_arrived', 'rebecca_seen', 'gobbi_done', 'baldi_active', 'baldi_done', 'plan_read', 'boss_active', 'boss_won', 'epilogue_done', 'fridge_heard', 'painting_seen', 'truth_gag', 'pause_gag'] as const;
export const itemIds = ['cookie', 'polaroid', 'batteries', 'sponge', 'fan', 'coaster', 'receipt'] as const;
export const relicIds = ['ladle', 'remote', 'cup'] as const;
export const memoryIds = ['shared_dinner', 'photo_album', 'gobbi_clue', 'rebecca_tip'] as const;
const Flag = z.enum(flags), Item = z.enum(itemIds), Relic = z.enum(relicIds), Memory = z.enum(memoryIds);
export const ConditionSchema = z.discriminatedUnion('op', [
  z.object({op:z.literal('flag'),id:Flag,value:z.boolean()}),
  z.object({op:z.literal('item'),id:Item,value:z.boolean()}),
  z.object({op:z.literal('relic'),id:Relic,value:z.boolean()}),
  z.object({op:z.literal('memory'),id:Memory,value:z.boolean()}),
  z.object({op:z.literal('hero'),id:z.enum(heroIds)}),
  z.object({op:z.literal('time'),minutes:z.number().int().min(0).max(1440)}),
  z.object({op:z.literal('stat'),id:z.enum(['patience','trust']),min:z.number().int().min(0).max(6)}),
]);
export const EffectSchema = z.discriminatedUnion('op', [
  z.object({op:z.literal('flag'),id:Flag,value:z.boolean()}),
  z.object({op:z.literal('give'),id:Item}),
  z.object({op:z.literal('exchange'),take:Item,give:Item}),
  z.object({op:z.literal('relic'),id:Relic}),
  z.object({op:z.literal('memory'),id:Memory}),
  z.object({op:z.literal('advance'),minutes:z.number().int().min(0).max(240)}),
  z.object({op:z.literal('stat'),id:z.enum(['patience','trust']),delta:z.number().int().min(-6).max(6)}),
  z.object({op:z.literal('resetDuel')}),
  z.object({op:z.literal('signal'),id:z.enum(['dishes','pause','boss','demo'])}),
]);
export const ChoiceSchema = z.object({id:z.string().regex(/^[a-z0-9_]+$/),label:z.string().min(1),tone:z.enum(['seria','meme','assurda','azione']).default('azione'),when:z.array(ConditionSchema).default([]),effects:z.array(EffectSchema).default([]),next:z.string().nullable()});
export const NodeSchema = z.object({id:z.string().regex(/^[a-z0-9_]+\.[a-z0-9_.]+$/),scene:z.string(),speaker:z.string(),text:z.string().min(1),when:z.array(ConditionSchema),choices:z.array(ChoiceSchema).min(1),onExhausted:z.string().nullable().default(null),entry:z.boolean(),integrated:z.boolean(),tags:z.array(z.string()),provenance:z.enum(['fonte','proposta','misto'])}).strict();
export const DialogueFileSchema = z.object({id:z.string(),title:z.string(),note:z.string(),nodes:z.array(NodeSchema).min(1),notApplicable:z.record(z.string(),z.string())}).strict();
export const CharacterSchema = z.object({id:z.string(),name:z.string(),role:z.enum(['hero','npc','narrator']),difficulty:z.enum(['easy','medium','hard','boss','none']),room:z.enum(roomIds).nullable(),color:z.string().regex(/^#[0-9a-f]{6}$/),description:z.string(),ability:z.string(),playHint:z.string().default(''),provenance:z.enum(['fonte','proposta','misto'])});
export const ItemSchema = z.object({id:Item,name:z.string(),description:z.string(),essential:z.boolean(),source:z.string()});
export const RelicSchema = z.object({id:Relic,name:z.string(),description:z.string()});
export const RoomSchema = z.object({id:z.enum(roomIds),name:z.string(),integrated:z.boolean(),connections:z.array(z.enum(roomIds)),description:z.string(),provenance:z.enum(['fonte','proposta','misto'])});
export const QuestSchema = z.object({id:z.string(),name:z.string(),integrated:z.boolean(),requires:z.array(ConditionSchema),complete:z.array(ConditionSchema),rewards:z.array(z.string()),description:z.string()});
export type Condition = z.infer<typeof ConditionSchema>;
export type Effect = z.infer<typeof EffectSchema>;
export type DialogueNode = z.infer<typeof NodeSchema>;
export type DialogueFile = z.infer<typeof DialogueFileSchema>;
export type Choice = z.infer<typeof ChoiceSchema>;
export type HeroId = typeof heroIds[number];
export type RoomId = typeof roomIds[number];
export type ItemId = typeof itemIds[number];
export type RelicId = typeof relicIds[number];
export type MemoryId = typeof memoryIds[number];
export type FlagId = typeof flags[number];
