import { Module } from "@nestjs/common";
import { PnrController } from "./pnr.controller";
import { PnrService } from "./pnr.service";
import { PnrServiceServerless } from "./pnr.service.serverless";
import { PnrApiService } from "./pnr-api.service";
import { NotificationsModuleServerless } from "../notifications/notifications.module.serverless";
import { AiModule } from "../ai/ai.module";

@Module({
  imports: [NotificationsModuleServerless, AiModule],
  controllers: [PnrController],
  providers: [
    PnrApiService,
    { provide: PnrService, useClass: PnrServiceServerless },
  ],
  exports: [PnrService],
})
export class PnrModuleServerless {}
