import { dayOf } from '../core/base/day.ts';

/** 이 컴퓨터의 오늘(YYYY-MM-DD). */
export const today = (): string => dayOf(new Date());
