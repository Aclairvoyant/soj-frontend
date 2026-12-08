/* generated using openapi-typescript-codegen -- do no edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { JudgeNodeVO } from './JudgeNodeVO';
import type { OrderItem } from './OrderItem';
export type Page_JudgeNodeVO_ = {
    countId?: string;
    current?: number;
    maxLimit?: number;
    optimizeCountSql?: boolean;
    orders?: Array<OrderItem>;
    pages?: number;
    records?: Array<JudgeNodeVO>;
    searchCount?: boolean;
    size?: number;
    total?: number;
};

