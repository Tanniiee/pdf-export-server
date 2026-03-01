import { Controller, Post, Body, Res } from '@nestjs/common';
import { PdfService } from './pdf.service';
import type { Response } from 'express';

@Controller('pdf')
export class PdfController {
  constructor(private readonly pdfService: PdfService) {}

  @Post('export')
  async exportPdf(@Body() body: any, @Res() res: Response) {
    const pdf = await this.pdfService.generatePdf(body);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename=event-plan.pdf',
    });

    res.send(pdf);
  }
}
