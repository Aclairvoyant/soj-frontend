/* generated using openapi-typescript-codegen -- do no edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type AdminSendMessageRequest = {
    contestId?: number | string;
    content?: string;
    expireDays?: number;
    extraData?: string;
    messageType?: string;
    priority?: string;
    pushNotification?: boolean;
    recipientIds?: Array<number | string>;
    scheduledTime?: number;
    sendMode?: string;
    title?: string;
};

