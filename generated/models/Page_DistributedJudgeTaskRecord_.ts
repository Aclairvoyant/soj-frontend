/* generated using openapi-typescript-codegen -- do no edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DistributedJudgeTaskRecord } from './DistributedJudgeTaskRecord';
import type { OrderItem } from './OrderItem';
export type Page_DistributedJudgeTaskRecord_ = {
    countId?: string;
    current?: number;
    maxLimit?: number;
    optimizeCountSql?: boolean;
    orders?: Array<OrderItem>;
    pages?: number;
    records?: Array<DistributedJudgeTaskRecord>;
    searchCount?: boolean;
    size?: number;
    total?: number;
};

