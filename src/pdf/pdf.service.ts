import { Injectable } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";
import * as puppeteer from "puppeteer";
import * as handlebars from "handlebars";

const vnNum2words = require("vn-num2words");

@Injectable()
export class PdfService {
  async generatePdf(data: any) {
    const templatePath = path.join(
      process.cwd(),
      "src",
      "pdf",
      "templates",
      "eventPlan.hbs"
    );

    const htmlTemplate = fs.readFileSync(templatePath, "utf8");

    // ===== REGISTER HELPERS =====

    handlebars.registerHelper('inc', function (value) {
      return value + 1;
    });

    handlebars.registerHelper("formatCurrency", function (value) {
      return Number(value || 0).toLocaleString("vi-VN");
    });

    const template = handlebars.compile(htmlTemplate);

    // ===== XỬ LÝ BUDGET =====
    const budgets = (data.budgets || []).map((item, index) => {
      const total = item.quantity * item.price;

      return {
        ...item,
        stt: index + 1,
        total,
      };
    });

    const grandTotal = budgets.reduce((sum, item) => sum + item.total, 0);

    // ===== BUILD HTML =====
    const html = template({
      ...data,
      budgets,
      grandTotal,
      totalInWords: vnNum2words(grandTotal),
    });

    // ===== LAUNCH BROWSER =====
    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();

    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "20mm",
        bottom: "20mm",
        left: "20mm",
        right: "20mm",
      },
    });

    await browser.close();

    return pdf;
  }
}
