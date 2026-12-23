// server.ts
import "dotenv/config";
import express2 from "express";
import http from "node:http";
import path2 from "node:path";

// server/dal/database.ts
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

// server/dal/catalog/enGrammar.ts
var EN_GRAMMAR_ALL = [
  // ================= A1: 20 базовых конструкций =================
  ["en", "grammar", "A1", "Verb to be (am / is / are)", "\u0421\u0432\u044F\u0437\u043A\u0430 \xAB\u0431\u044B\u0442\u044C / \u044F\u0432\u043B\u044F\u0442\u044C\u0441\u044F\xBB \u0432 \u043D\u0430\u0441\u0442\u043E\u044F\u0449\u0435\u043C", "S + am/is/are + N/Adj", "I am a student, and this app is helpful.", "\u0412 \u0430\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u043E\u043C \u0441\u0432\u044F\u0437\u043A\u0430 \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u0430 \u0434\u0430\u0436\u0435 \u0435\u0441\u043B\u0438 \u0432 \u0440\u0443\u0441\u0441\u043A\u043E\u043C \u0435\u0451 \u043D\u0435\u0442.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "A1", "There is / There are", "\u0423\u043A\u0430\u0437\u0430\u043D\u0438\u0435 \u043D\u0430 \u043D\u0430\u043B\u0438\u0447\u0438\u0435 \u043F\u0440\u0435\u0434\u043C\u0435\u0442\u0430 \u0438\u043B\u0438 \u043B\u044E\u0434\u0435\u0439", "There is + sg / There are + pl", "There are twenty cards waiting in my deck today.", "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0434\u043B\u044F \u043D\u043E\u0432\u043E\u0433\u043E \u043E\u0431\u044A\u0435\u043A\u0442\u0430 \u0432 \u043D\u0430\u0447\u0430\u043B\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "A1", "Present Simple vs Continuous", "\u0420\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u043E\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 vs \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u043F\u0440\u044F\u043C\u043E \u0441\u0435\u0439\u0447\u0430\u0441", "V/V-s vs am/is/are + V-ing", "I review words every morning, and I am reading an article now.", "\u0413\u043B\u0430\u0433\u043E\u043B\u044B \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u044F (know, like, understand) \u043E\u0431\u044B\u0447\u043D\u043E \u043D\u0435 \u0441\u0442\u0430\u0432\u044F\u0442\u0441\u044F \u0432 Continuous.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "A1", "Going to for plans", "\u041D\u0430\u043C\u0435\u0440\u0435\u043D\u0438\u0435 \u0438\u043B\u0438 \u043F\u043B\u0430\u043D \u043D\u0430 \u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0435\u0435 \u0431\u0443\u0434\u0443\u0449\u0435\u0435", "am/is/are going to + V1", "I am going to finish my essay tonight.", "\u0414\u043B\u044F \u0441\u043F\u043E\u043D\u0442\u0430\u043D\u043D\u043E\u0433\u043E \u0440\u0435\u0448\u0435\u043D\u0438\u044F \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 will, \u0434\u043B\u044F \u043F\u043B\u0430\u043D\u0430 \u2014 going to.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "A1", "Comparatives & Superlatives", "\u0421\u0440\u0430\u0432\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u0430\u044F \u0438 \u043F\u0440\u0435\u0432\u043E\u0441\u0445\u043E\u0434\u043D\u0430\u044F \u0441\u0442\u0435\u043F\u0435\u043D\u0438", "-er / more ... than; the -est / the most ...", "Active recall is more effective than passive reading.", "\u0418\u0441\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F: good \u2013 better \u2013 best, bad \u2013 worse \u2013 worst.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A1", "Do / Does Questions", "\u0412\u043E\u043F\u0440\u043E\u0441\u044B \u0438 \u043E\u0442\u0440\u0438\u0446\u0430\u043D\u0438\u044F \u0432 Present Simple", "Do/Does + S + V1 ...?", "Does your brother practice English every day?", "\u041F\u043E\u0441\u043B\u0435 does \u0441\u043C\u044B\u0441\u043B\u043E\u0432\u043E\u0439 \u0433\u043B\u0430\u0433\u043E\u043B \u0432\u0441\u0435\u0433\u0434\u0430 \u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0430\u0435\u0442\u0441\u044F \u043A \u043D\u0430\u0447\u0430\u043B\u044C\u043D\u043E\u0439 \u0444\u043E\u0440\u043C\u0435 \u0431\u0435\u0437 -s.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "A1", "Can / Can\u2019t for Ability", "\u0423\u043C\u0435\u043D\u0438\u0435 \u0438\u043B\u0438 \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u044C \u0441\u0434\u0435\u043B\u0430\u0442\u044C \u0447\u0442\u043E-\u0442\u043E", "S + can/can\u2019t + V1", "You can hear each word using speech synthesis.", "\u041F\u043E\u0441\u043B\u0435 can \u043D\u0435 \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0447\u0430\u0441\u0442\u0438\u0446\u0430 to \u0438 \u043D\u0435 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u0442\u0441\u044F -s.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C"],
  ["en", "grammar", "A1", "Past Simple (Regular & Be)", "\u0417\u0430\u0432\u0435\u0440\u0448\u0451\u043D\u043D\u043E\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u0432 \u043F\u0440\u043E\u0448\u043B\u043E\u043C", "S + V-ed / was / were", "We completed the setup yesterday evening.", "\u041E\u0442\u0440\u0438\u0446\u0430\u043D\u0438\u0435 \u0438 \u0432\u043E\u043F\u0440\u043E\u0441 \u0441\u0442\u0440\u043E\u044F\u0442\u0441\u044F \u0447\u0435\u0440\u0435\u0437 did + V1.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "A1", "Articles: a / an / the", "\u041D\u0435\u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0451\u043D\u043D\u044B\u0439 \u0438 \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0451\u043D\u043D\u044B\u0439 \u0430\u0440\u0442\u0438\u043A\u043B\u0438", "a/an + \u043D\u043E\u0432\u043E\u0435; the + \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u043E\u0435", "Open a notebook and read the first sentence.", "An \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u043F\u0435\u0440\u0435\u0434 \u0433\u043B\u0430\u0441\u043D\u044B\u043C \u0437\u0432\u0443\u043A\u043E\u043C (an hour, a university).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A1", "Countable vs Uncountable Nouns", "\u0418\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u044B\u0435 \u0438 \u043D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u044B\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435", "many cards / much advice", "Advice and knowledge are uncountable in English.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u044B\u0435 \u043D\u0435 \u0438\u043C\u0435\u044E\u0442 \u043C\u043D\u043E\u0436\u0435\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0433\u043E \u0447\u0438\u0441\u043B\u0430 \u0438 \u0430\u0440\u0442\u0438\u043A\u043B\u044F a/an.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A1", "Prepositions of Time (at / on / in)", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433\u0438 \u0432\u0440\u0435\u043C\u0435\u043D\u0438", "at 9:00 / on Monday / in May", "The lesson starts at nine on Friday in June.", "\u0417\u0430\u043F\u043E\u043C\u043D\u0438\u0442\u0435: in the morning, at night, on the weekend (US).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0438"],
  ["en", "grammar", "A1", "Prepositions of Place (in / on / at)", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433\u0438 \u043C\u0435\u0441\u0442\u0430", "in a box / on a table / at the desk", "Meet me at the station on Main Street in Kyoto.", "In \u2014 \u0432\u043D\u0443\u0442\u0440\u0438, on \u2014 \u043D\u0430 \u043F\u043E\u0432\u0435\u0440\u0445\u043D\u043E\u0441\u0442\u0438, at \u2014 \u0442\u043E\u0447\u043A\u0430.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0438"],
  ["en", "grammar", "A1", "Possessive Pronouns (my / mine)", "\u041F\u0440\u0438\u0442\u044F\u0436\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u043C\u0435\u0441\u0442\u043E\u0438\u043C\u0435\u043D\u0438\u044F \u0438 \u0444\u043E\u0440\u043C\u0430 \u0431\u0435\u0437 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0433\u043E", "my book = mine", "This is my dictionary, and that one is yours.", "\u0410\u0431\u0441\u043E\u043B\u044E\u0442\u043D\u044B\u0435 \u0444\u043E\u0440\u043C\u044B (mine, yours, ours, theirs) \u0443\u043F\u043E\u0442\u0440\u0435\u0431\u043B\u044F\u044E\u0442\u0441\u044F \u0431\u0435\u0437 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0433\u043E.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A1", "Demonstratives (this / that / these / those)", "\u0423\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u043C\u0435\u0441\u0442\u043E\u0438\u043C\u0435\u043D\u0438\u044F", "this/these (\u0440\u044F\u0434\u043E\u043C) vs that/those (\u0434\u0430\u043B\u0435\u043A\u043E)", "These cards are easy, but those verbs need review.", "\u0421\u043B\u0435\u0434\u0438\u0442\u0435 \u0437\u0430 \u0441\u043E\u0433\u043B\u0430\u0441\u043E\u0432\u0430\u043D\u0438\u0435\u043C \u0447\u0438\u0441\u043B\u0430 (these/those + plural).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A1", "Object Pronouns (me / him / them)", "\u041C\u0435\u0441\u0442\u043E\u0438\u043C\u0435\u043D\u0438\u044F \u0432 \u043E\u0431\u044A\u0435\u043A\u0442\u043D\u043E\u043C \u043F\u0430\u0434\u0435\u0436\u0435", "V / prep + me/you/him/her/us/them", "Invite them to join our room tonight.", "\u0412\u0441\u0435\u0433\u0434\u0430 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u044E\u0442\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u0433\u043B\u0430\u0433\u043E\u043B\u043E\u0432 \u0438 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u043E\u0432.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A1", "Imperative Sentences", "\u041F\u043E\u0432\u0435\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u043D\u0430\u043A\u043B\u043E\u043D\u0435\u043D\u0438\u0435 (\u0438\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u0438)", "V1 ... / Don\u2019t + V1 ...", "Click the card to flip it; do not rush.", "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0431\u0435\u0437 \u043F\u043E\u0434\u043B\u0435\u0436\u0430\u0449\u0435\u0433\u043E you.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "A1", "Adverbs of Frequency", "\u041D\u0430\u0440\u0435\u0447\u0438\u044F \u0447\u0430\u0441\u0442\u043E\u0442\u044B (always / usually / never)", "S + adv + V / S + be + adv", "I usually review cards before breakfast.", "\u0421\u0442\u0430\u0432\u044F\u0442\u0441\u044F \u043F\u0435\u0440\u0435\u0434 \u0441\u043C\u044B\u0441\u043B\u043E\u0432\u044B\u043C \u0433\u043B\u0430\u0433\u043E\u043B\u043E\u043C, \u043D\u043E \u043F\u043E\u0441\u043B\u0435 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 be.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A1", "Some vs Any", "\u041D\u0435\u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0451\u043D\u043D\u044B\u0435 \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0438\u0442\u0435\u043B\u0438 \u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u0430", "some (\u0443\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0435) / any (\u0432\u043E\u043F\u0440\u043E\u0441, \u043E\u0442\u0440\u0438\u0446\u0430\u043D\u0438\u0435)", "I saved some verbs, but I do not have any idioms yet.", "\u0412 \u0432\u0435\u0436\u043B\u0438\u0432\u043E\u0439 \u043F\u0440\u043E\u0441\u044C\u0431\u0435/\u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0438 \u043C\u043E\u0436\u043D\u043E \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C some.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A1", "Like / Love + V-ing", "\u0412\u044B\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u043F\u0440\u0435\u0434\u043F\u043E\u0447\u0442\u0435\u043D\u0438\u0439 \u0441 \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0435\u043C", "like/love/hate + V-ing", "I enjoy practicing with short timed quizzes.", "\u0414\u043B\u044F \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u043E\u0433\u043E \u043E\u0434\u043D\u043E\u043A\u0440\u0430\u0442\u043D\u043E\u0433\u043E \u0436\u0435\u043B\u0430\u043D\u0438\u044F \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u044E\u0442 would like to + V1.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 \u0438 \u0438\u043D\u0444\u0438\u043D\u0438\u0442\u0438\u0432"],
  ["en", "grammar", "A1", "Possessive \u2019s", "\u041F\u0440\u0438\u0442\u044F\u0436\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u043F\u0430\u0434\u0435\u0436 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0445", "noun\u2019s + item / plural s\u2019", "Elena\u2019s German deck has six saved cards.", "\u0414\u043B\u044F \u043C\u043D\u043E\u0436\u0435\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0433\u043E \u0447\u0438\u0441\u043B\u0430 \u043D\u0430 -s \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u0430\u043F\u043E\u0441\u0442\u0440\u043E\u0444 (students\u2019 notes).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  // ================= A2: 20 конструкций повседневной речи =================
  ["en", "grammar", "A2", "Past Simple vs Past Continuous", "\u0417\u0430\u0432\u0435\u0440\u0448\u0451\u043D\u043D\u043E\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 vs \u0444\u043E\u043D \u0432 \u043F\u0440\u043E\u0448\u043B\u043E\u043C", "V2 vs was/were + V-ing", "I was reviewing cards when my friend called me.", "\u0414\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0444\u043E\u043D\u043E\u0432\u043E\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u043F\u0440\u0435\u0440\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u043C \u0441\u043E\u0431\u044B\u0442\u0438\u0435\u043C \u0432 Past Simple.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "A2", "Too vs Enough", "\u0421\u043B\u0438\u0448\u043A\u043E\u043C vs \u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u043E", "too + adj / adj + enough", "This phrase is easy enough to remember, not too complex.", "Enough \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0433\u043E, \u043D\u043E \u043F\u0435\u0440\u0435\u0434 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u043C (enough time).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A2", "First Conditional", "\u0420\u0435\u0430\u043B\u044C\u043D\u043E\u0435 \u0443\u0441\u043B\u043E\u0432\u0438\u0435 \u0432 \u0431\u0443\u0434\u0443\u0449\u0435\u043C", "If + Present Simple, will + V1", "If you practice daily, you will remember these verbs.", "\u0412 \u043F\u0440\u0438\u0434\u0430\u0442\u043E\u0447\u043D\u043E\u0439 \u0447\u0430\u0441\u0442\u0438 \u043F\u043E\u0441\u043B\u0435 if/when \u0431\u0443\u0434\u0443\u0449\u0435\u0435 \u0432\u0440\u0435\u043C\u044F will \u043D\u0435 \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0435"],
  ["en", "grammar", "A2", "Have to vs Must", "\u0412\u043D\u0435\u0448\u043D\u044F\u044F \u043D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u043E\u0441\u0442\u044C vs \u0432\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u0435\u0435 \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u043E", "have to / must + V1", "You must back up secrets; users have to confirm email.", "\u041E\u0442\u0440\u0438\u0446\u0430\u043D\u0438\u044F \u0440\u0430\u0437\u043B\u0438\u0447\u0430\u044E\u0442\u0441\u044F: must not (\u0437\u0430\u043F\u0440\u0435\u0442) vs do not have to (\u043D\u0435 \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C"],
  ["en", "grammar", "A2", "Quantifiers: much / many / a few", "\u0412\u044B\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u0430", "many/few + countable; much/little + uncountable", "I only have a few minutes, but there is much to learn.", "A few / a little \u2014 \xAB\u043D\u0435\u043C\u043D\u043E\u0433\u043E, \u043D\u043E \u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u043E\xBB; few / little \u2014 \xAB\u043C\u0430\u043B\u043E\xBB.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A2", "Zero Conditional", "\u041E\u0431\u0449\u0438\u0435 \u0437\u0430\u043A\u043E\u043D\u043E\u043C\u0435\u0440\u043D\u043E\u0441\u0442\u0438 \u0438 \u0444\u0430\u043A\u0442\u044B", "If + Present Simple, Present Simple", "If you answer wrongly, the interval resets to one day.", "\u0427\u0430\u0441\u0442\u043E if \u043C\u043E\u0436\u043D\u043E \u0437\u0430\u043C\u0435\u043D\u0438\u0442\u044C \u043D\u0430 when \u0431\u0435\u0437 \u043F\u043E\u0442\u0435\u0440\u0438 \u0441\u043C\u044B\u0441\u043B\u0430.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0435"],
  ["en", "grammar", "A2", "Should / Shouldn\u2019t for Advice", "\u0421\u043E\u0432\u0435\u0442 \u0438 \u0440\u0435\u043A\u043E\u043C\u0435\u043D\u0434\u0430\u0446\u0438\u044F", "S + should(n\u2019t) + V1", "You should review older cards before adding new ones.", "\u0411\u043E\u043B\u0435\u0435 \u043C\u044F\u0433\u043A\u0430\u044F \u0444\u043E\u0440\u043C\u0430, \u0447\u0435\u043C must.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C"],
  ["en", "grammar", "A2", "Present Perfect (ever / never)", "\u0416\u0438\u0437\u043D\u0435\u043D\u043D\u044B\u0439 \u043E\u043F\u044B\u0442 \u0431\u0435\u0437 \u0442\u043E\u0447\u043D\u043E\u0439 \u0434\u0430\u0442\u044B", "have/has + (ever/never) + V3", "Have you ever tried collaborative vocabulary duels?", "\u0412 \u0430\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u043E\u043C \u043E\u0442\u0440\u0438\u0446\u0430\u043D\u0438\u0435 \u0442\u043E\u043B\u044C\u043A\u043E \u043E\u0434\u043D\u043E (never, \u0431\u0435\u0437 not).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "A2", "Present Perfect (just / already / yet)", "\u0421\u0432\u0435\u0436\u0438\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u044F \u0438 \u043E\u0436\u0438\u0434\u0430\u043D\u0438\u0435 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0430", "have/has + just/already + V3; ... yet", "I have already finished today\u2019s quiz, not grammar yet.", "Yet \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0432 \u043A\u043E\u043D\u0446\u0435 \u0432\u043E\u043F\u0440\u043E\u0441\u043E\u0432 \u0438 \u043E\u0442\u0440\u0438\u0446\u0430\u043D\u0438\u0439.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "A2", "Will vs Going to", "\u0421\u043F\u043E\u043D\u0442\u0430\u043D\u043D\u043E\u0435 \u0440\u0435\u0448\u0435\u043D\u0438\u0435 / \u043F\u0440\u043E\u0433\u043D\u043E\u0437 vs \u0433\u043E\u0442\u043E\u0432\u044B\u0439 \u043F\u043B\u0430\u043D", "will + V1 vs be going to + V1", "Wait, I will send you the room code right now.", "\u041E\u0431\u0435\u0449\u0430\u043D\u0438\u044F \u0438 \u043C\u0433\u043D\u043E\u0432\u0435\u043D\u043D\u044B\u0435 \u0440\u0435\u0448\u0435\u043D\u0438\u044F \u0432\u0441\u0435\u0433\u0434\u0430 \u043F\u0435\u0440\u0435\u0434\u0430\u044E\u0442\u0441\u044F \u0447\u0435\u0440\u0435\u0437 will.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "A2", "As ... as Comparison", "\u0421\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u0435 \u0440\u0430\u0432\u0435\u043D\u0441\u0442\u0432\u0430", "as + adj/adv + as", "Audio review is as helpful as written practice.", "\u0412 \u043E\u0442\u0440\u0438\u0446\u0430\u043D\u0438\u0438: not as ... as.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A2", "Reflexive Pronouns (myself / yourself)", "\u0412\u043E\u0437\u0432\u0440\u0430\u0442\u043D\u044B\u0435 \u043C\u0435\u0441\u0442\u043E\u0438\u043C\u0435\u043D\u0438\u044F", "S + V + myself/yourself/themselves", "Explain the rule to yourself in simple words.", "\u0423\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u043E\u0435 \u0432\u044B\u0440\u0430\u0436\u0435\u043D\u0438\u0435: by myself (\u0441\u0430\u043C\u043E\u0441\u0442\u043E\u044F\u0442\u0435\u043B\u044C\u043D\u043E).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A2", "Could / Would for Polite Requests", "\u0412\u0435\u0436\u043B\u0438\u0432\u044B\u0435 \u043F\u0440\u043E\u0441\u044C\u0431\u044B", "Could/Would you + V1 ...?", "Could you clarify the difference between affect and effect?", "\u0412\u0435\u0436\u043B\u0438\u0432\u0435\u0435, \u0447\u0435\u043C \u043F\u0440\u044F\u043C\u043E\u0435 \u043F\u043E\u0432\u0435\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u043D\u0430\u043A\u043B\u043E\u043D\u0435\u043D\u0438\u0435.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C"],
  ["en", "grammar", "A2", "May / Might for Possibility", "\u0412\u0435\u0440\u043E\u044F\u0442\u043D\u043E\u0441\u0442\u044C \u0432 \u043D\u0430\u0441\u0442\u043E\u044F\u0449\u0435\u043C \u0438\u043B\u0438 \u0431\u0443\u0434\u0443\u0449\u0435\u043C", "S + may/might + V1", "We might add a German catalog in the next semester.", "Might \u0432\u044B\u0440\u0430\u0436\u0430\u0435\u0442 \u0447\u0443\u0442\u044C \u043C\u0435\u043D\u044C\u0448\u0443\u044E \u0443\u0432\u0435\u0440\u0435\u043D\u043D\u043E\u0441\u0442\u044C, \u0447\u0435\u043C may.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C"],
  ["en", "grammar", "A2", "Infinitive of Purpose (to + V1)", "\u0418\u043D\u0444\u0438\u043D\u0438\u0442\u0438\u0432 \u0446\u0435\u043B\u0438 (\xAB\u0447\u0442\u043E\u0431\u044B\xBB)", "... to + V1 (in order to)", "We indexed the table to make searches faster.", "\u041D\u0435 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 for + V1 \u0434\u043B\u044F \u0432\u044B\u0440\u0430\u0436\u0435\u043D\u0438\u044F \u0446\u0435\u043B\u0438 (\u0442\u043E\u043B\u044C\u043A\u043E to + V1).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 \u0438 \u0438\u043D\u0444\u0438\u043D\u0438\u0442\u0438\u0432"],
  ["en", "grammar", "A2", "Both / Either / Neither", "\u0412\u044B\u0431\u043E\u0440 \u0438\u0437 \u0434\u0432\u0443\u0445 \u043F\u0440\u0435\u0434\u043C\u0435\u0442\u043E\u0432 \u0438\u043B\u0438 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u043E\u0432", "both A and B / either A or B / neither A nor B", "Neither option leaked the correct answer to clients.", "\u041F\u043E\u0441\u043B\u0435 neither ... nor \u0433\u043B\u0430\u0433\u043E\u043B \u0441\u043E\u0433\u043B\u0430\u0441\u0443\u0435\u0442\u0441\u044F \u0441 \u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u043C \u043F\u043E\u0434\u043B\u0435\u0436\u0430\u0449\u0438\u043C.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A2", "Subject vs Object Questions", "\u0412\u043E\u043F\u0440\u043E\u0441\u044B \u043A \u043F\u043E\u0434\u043B\u0435\u0436\u0430\u0449\u0435\u043C\u0443 \u0431\u0435\u0437 do/did", "Who/What + V ...? vs Who/What + aux + S + V?", "Who created this room? vs Which room did you join?", "\u0415\u0441\u043B\u0438 who/what \u044F\u0432\u043B\u044F\u0435\u0442\u0441\u044F \u043F\u043E\u0434\u043B\u0435\u0436\u0430\u0449\u0438\u043C, \u0432\u0441\u043F\u043E\u043C\u043E\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 do \u043D\u0435 \u043D\u0443\u0436\u0435\u043D.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "A2", "So / Such ... that", "\u0421\u043B\u0435\u0434\u0441\u0442\u0432\u0438\u0435 (\xAB\u0442\u0430\u043A\u043E\u0439 ..., \u0447\u0442\u043E ...\xBB)", "so + adj / such + (a) + adj + N + that", "The example was so clear that everyone remembered it.", "So \u2014 \u043F\u0435\u0440\u0435\u0434 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u043C \u0431\u0435\u0437 \u0441\u0443\u0449., such \u2014 \u043F\u0435\u0440\u0435\u0434 \u0438\u043C\u0435\u043D\u043D\u043E\u0439 \u0433\u0440\u0443\u043F\u043F\u043E\u0439.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "A2", "Indefinite Pronouns (someone / anything)", "\u041D\u0435\u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0451\u043D\u043D\u044B\u0435 \u043C\u0435\u0441\u0442\u043E\u0438\u043C\u0435\u043D\u0438\u044F", "some-/any-/no-/every- + body/thing/where", "Does anyone know how to pronounce queue?", "\u0421\u043E\u0433\u043B\u0430\u0441\u0443\u044E\u0442\u0441\u044F \u0441 \u0433\u043B\u0430\u0433\u043E\u043B\u043E\u043C \u0432 \u0435\u0434\u0438\u043D\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u043C \u0447\u0438\u0441\u043B\u0435 (Everyone is ready).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "A2", "Since vs For in Present Perfect", "\u0422\u043E\u0447\u043A\u0430 \u043E\u0442\u0441\u0447\u0451\u0442\u0430 vs \u0434\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C \u043F\u0435\u0440\u0438\u043E\u0434\u0430", "since + moment / for + duration", "She has kept her streak for ten days since Monday.", "Since \u2014 \xAB\u0441 \u043A\u0430\u043A\u043E\u0433\u043E \u043C\u043E\u043C\u0435\u043D\u0442\u0430\xBB, for \u2014 \xAB\u0432 \u0442\u0435\u0447\u0435\u043D\u0438\u0435 \u043A\u0430\u043A\u043E\u0433\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0438\xBB.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0438"],
  // ================= B1: 20 конструкций среднего уровня =================
  ["en", "grammar", "B1", "Present Perfect vs Past Simple", "\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u0441 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u043E\u043C \u0441\u0435\u0439\u0447\u0430\u0441 vs \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D\u043D\u043E\u0435 \u0432 \u043F\u0440\u043E\u0448\u043B\u043E\u043C", "have/has + V3 vs V2", "I have deployed the service / I deployed it yesterday.", "\u041D\u0435 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 Present Perfect \u0441 \u0442\u043E\u0447\u043D\u044B\u043C\u0438 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044F\u043C\u0438 \u043F\u0440\u043E\u0448\u043B\u043E\u0433\u043E (yesterday, in 2022).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "B1", "Used to + Infinitive", "\u0420\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u043E\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u0432 \u043F\u0440\u043E\u0448\u043B\u043E\u043C", "used to + V1", "Developers used to configure servers manually before Docker.", "\u041E\u0442\u0440\u0438\u0446\u0430\u043D\u0438\u0435: did not use to + V1.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "B1", "Passive Voice (Present & Past)", "\u0424\u043E\u043A\u0443\u0441 \u043D\u0430 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0438 \u0438\u043B\u0438 \u043E\u0431\u044A\u0435\u043A\u0442\u0435", "am/is/are/was/were + V3", "All queries are parameterized to prevent SQL injection.", "\u0418\u0441\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u0432\u0432\u043E\u0434\u0438\u0442\u0441\u044F \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u043E\u043C by.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0437\u0430\u043B\u043E\u0433"],
  ["en", "grammar", "B1", "Gerund vs Infinitive", "\u0412\u044B\u0431\u043E\u0440 \u0444\u043E\u0440\u043C\u044B \u0433\u043B\u0430\u0433\u043E\u043B\u0430 \u043F\u043E\u0441\u043B\u0435 \u0434\u0440\u0443\u0433\u043E\u0433\u043E \u0433\u043B\u0430\u0433\u043E\u043B\u0430", "enjoy/avoid + V-ing; decide/want + to V1", "Avoid translating word for word; decide to practice speaking.", "\u041F\u043E\u0441\u043B\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u043E\u0432 \u0432\u0441\u0435\u0433\u0434\u0430 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 (good at reading).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 \u0438 \u0438\u043D\u0444\u0438\u043D\u0438\u0442\u0438\u0432"],
  ["en", "grammar", "B1", "Relative Clauses (who/which/that)", "\u041E\u043F\u0440\u0435\u0434\u0435\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u043F\u0440\u0438\u0434\u0430\u0442\u043E\u0447\u043D\u044B\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u044F", "noun + who/which/that + clause", "The algorithm that schedules reviews improves retention.", "\u0412 \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0445 \u043F\u0440\u0438\u0434\u0430\u0442\u043E\u0447\u043D\u044B\u0445 \u0437\u0430\u043F\u044F\u0442\u0430\u044F \u043F\u0435\u0440\u0435\u0434 which/that \u043D\u0435 \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "B1", "Reported Speech (Tense Shift)", "\u041A\u043E\u0441\u0432\u0435\u043D\u043D\u0430\u044F \u0440\u0435\u0447\u044C \u0441\u043E \u0441\u0434\u0432\u0438\u0433\u043E\u043C \u0432\u0440\u0435\u043C\u0451\u043D", "said (that) + Past Tense", "She said that she had completed the grammar exercise.", "Yesterday \u043C\u0435\u043D\u044F\u0435\u0442\u0441\u044F \u043D\u0430 the day before, tomorrow \u2014 \u043D\u0430 the next day.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043A\u043E\u0441\u0432\u0435\u043D\u043D\u0430\u044F \u0440\u0435\u0447\u044C"],
  ["en", "grammar", "B1", "Present Perfect Continuous", "\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0435, \u043D\u0430\u0447\u0430\u0432\u0448\u0435\u0435\u0441\u044F \u0432 \u043F\u0440\u043E\u0448\u043B\u043E\u043C \u0438 \u0432\u0441\u0451 \u0435\u0449\u0451 \u0438\u0434\u0443\u0449\u0435\u0435", "have/has + been + V-ing", "I have been studying B1 grammar since September.", "\u0414\u0435\u043B\u0430\u0435\u0442 \u0430\u043A\u0446\u0435\u043D\u0442 \u043D\u0430 \u043F\u0440\u043E\u0446\u0435\u0441\u0441\u0435 \u0438 \u0434\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u0438, \u0430 \u043D\u0435 \u043D\u0430 \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D\u043D\u043E\u043C \u0447\u0438\u0441\u043B\u0435.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "B1", "Past Perfect (Sequence)", "\u041F\u0440\u0435\u0434\u043F\u0440\u043E\u0448\u0435\u0434\u0448\u0435\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 (\u0434\u043E \u0434\u0440\u0443\u0433\u043E\u0433\u043E \u0432 \u043F\u0440\u043E\u0448\u043B\u043E\u043C)", "had + V3", "By the time we restarted, the test had already passed.", "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0434\u043B\u044F \u043F\u043E\u043A\u0430\u0437\u0430 \u0431\u043E\u043B\u0435\u0435 \u0440\u0430\u043D\u043D\u0435\u0433\u043E \u0441\u043E\u0431\u044B\u0442\u0438\u044F \u0432 \u0446\u0435\u043F\u043E\u0447\u043A\u0435.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "B1", "Be used to / Get used to + V-ing", "\u041F\u0440\u0438\u0432\u044B\u0447\u043A\u0430 / \u043F\u0440\u043E\u0446\u0435\u0441\u0441 \u043F\u0440\u0438\u0432\u044B\u043A\u0430\u043D\u0438\u044F", "be/get used to + N / V-ing", "I am used to reading documentation in English.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 used to + V1 (\xAB\u0440\u0430\u043D\u044C\u0448\u0435 \u0434\u0435\u043B\u0430\u043B\xBB). \u0417\u0434\u0435\u0441\u044C to \u2014 \u043F\u0440\u0435\u0434\u043B\u043E\u0433!", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 \u0438 \u0438\u043D\u0444\u0438\u043D\u0438\u0442\u0438\u0432"],
  ["en", "grammar", "B1", "Question Tags", "\u0420\u0430\u0437\u0434\u0435\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u0432\u043E\u043F\u0440\u043E\u0441\u044B \u0434\u043B\u044F \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F", "S + aux ..., aux-not + S?", "You saved the database backup, didn\u2019t you?", "\u041F\u043E\u0441\u043B\u0435 \u0443\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0439 \u0447\u0430\u0441\u0442\u0438 \u0438\u0434\u0451\u0442 \u043E\u0442\u0440\u0438\u0446\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0445\u0432\u043E\u0441\u0442\u0438\u043A \u0438 \u043D\u0430\u043E\u0431\u043E\u0440\u043E\u0442.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "B1", "Unless = If not", "\u041E\u0442\u0440\u0438\u0446\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0443\u0441\u043B\u043E\u0432\u0438\u0435 \u0447\u0435\u0440\u0435\u0437 unless", "unless + Present Simple (= if ... not)", "The build fails unless every import is valid.", "\u041F\u043E\u0441\u043B\u0435 unless \u043D\u0435 \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u043E\u0442\u0440\u0438\u0446\u0430\u043D\u0438\u0435 not \u0438 \u043D\u0435 \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F will.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0435"],
  ["en", "grammar", "B1", "Linking Words of Contrast", "\u0421\u043E\u044E\u0437\u044B \u043F\u0440\u043E\u0442\u0438\u0432\u043E\u043F\u043E\u0441\u0442\u0430\u0432\u043B\u0435\u043D\u0438\u044F", "although + clause / despite + N / -ing", "Although the catalog is large, filtering remains instant.", "\u041D\u0435\u0441\u043C\u043E\u0442\u0440\u044F \u043D\u0430 \u0442\u043E \u0447\u0442\u043E \u2014 although; \u043D\u0435\u0441\u043C\u043E\u0442\u0440\u044F \u043D\u0430 + \u0441\u0443\u0449. \u2014 despite / in spite of.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "B1", "Linking Words of Purpose & Result", "\u0412\u044B\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u0446\u0435\u043B\u0438 \u0438 \u0441\u043B\u0435\u0434\u0441\u0442\u0432\u0438\u044F", "so that + clause / therefore / as a result", "We added pagination so that rendering stays smooth.", "Therefore \u0438 however \u0432\u044B\u0434\u0435\u043B\u044F\u044E\u0442\u0441\u044F \u0442\u043E\u0447\u043A\u043E\u0439 \u0441 \u0437\u0430\u043F\u044F\u0442\u043E\u0439 \u0438\u043B\u0438 \u0442\u043E\u0447\u043A\u043E\u0439.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "B1", "Verb + Preposition Patterns", "\u0424\u0438\u043A\u0441\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0438 \u043F\u043E\u0441\u043B\u0435 \u0433\u043B\u0430\u0433\u043E\u043B\u043E\u0432", "depend on / rely on / apologize for / succeed in", "Your interval depends on how confidently you answered.", "\u041F\u043E\u0441\u043B\u0435 \u043B\u044E\u0431\u043E\u0433\u043E \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 \u0433\u043B\u0430\u0433\u043E\u043B \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0432 -ing \u0444\u043E\u0440\u043C\u0435.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0438"],
  ["en", "grammar", "B1", "Adjectives Ending in -ed vs -ing", "\u0427\u0443\u0432\u0441\u0442\u0432\u043E vs \u0441\u0432\u043E\u0439\u0441\u0442\u0432\u043E \u043F\u0440\u0435\u0434\u043C\u0435\u0442\u0430", "-ed (\u0438\u0441\u043F\u044B\u0442\u044B\u0432\u0430\u0435\u0442) / -ing (\u0432\u044B\u0437\u044B\u0432\u0430\u0435\u0442)", "The game is engaging, so learners feel motivated.", "Interested (\u0437\u0430\u0438\u043D\u0442\u0435\u0440\u0435\u0441\u043E\u0432\u0430\u043D\u043D\u044B\u0439) vs interesting (\u0438\u043D\u0442\u0435\u0440\u0435\u0441\u043D\u044B\u0439).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0447\u0430\u0441\u0442\u0438 \u0440\u0435\u0447\u0438"],
  ["en", "grammar", "B1", "Reported Questions", "\u041A\u043E\u0441\u0432\u0435\u043D\u043D\u044B\u0435 \u0432\u043E\u043F\u0440\u043E\u0441\u044B \u0441 \u043F\u0440\u044F\u043C\u044B\u043C \u043F\u043E\u0440\u044F\u0434\u043A\u043E\u043C \u0441\u043B\u043E\u0432", "asked if/whether + S + V", "She asked whether the duel saved session stats.", "\u0412 \u043A\u043E\u0441\u0432\u0435\u043D\u043D\u043E\u043C \u0432\u043E\u043F\u0440\u043E\u0441\u0435 \u043F\u043E\u0440\u044F\u0434\u043E\u043A \u0441\u043B\u043E\u0432 \u043F\u0440\u044F\u043C\u043E\u0439 \u0438 \u0432\u043E\u043F\u0440\u043E\u0441\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0437\u043D\u0430\u043A \u043D\u0435 \u043D\u0443\u0436\u0435\u043D.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043A\u043E\u0441\u0432\u0435\u043D\u043D\u0430\u044F \u0440\u0435\u0447\u044C"],
  ["en", "grammar", "B1", "Passive with Modals", "\u0421\u0442\u0440\u0430\u0434\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0437\u0430\u043B\u043E\u0433 \u0441 \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u044B\u043C\u0438 \u0433\u043B\u0430\u0433\u043E\u043B\u0430\u043C\u0438", "modal + be + V3", "All secrets must be stored in environment variables.", "Can be updated, should be checked, might be delayed.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0437\u0430\u043B\u043E\u0433"],
  ["en", "grammar", "B1", "Stop / Remember / Forget (+ V-ing vs to V1)", "\u0420\u0430\u0437\u043D\u044B\u0439 \u0441\u043C\u044B\u0441\u043B \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u044F \u0438 \u0438\u043D\u0444\u0438\u043D\u0438\u0442\u0438\u0432\u0430", "remember to do (\u043D\u0435 \u0437\u0430\u0431\u044B\u0442\u044C) vs doing (\u043F\u043E\u043C\u043D\u0438\u0442\u044C \u043A\u0430\u043A \u0434\u0435\u043B\u0430\u043B)", "Remember to commit your code; I remember writing this test.", "Stop to smoke \u2014 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C\u0441\u044F, \u0447\u0442\u043E\u0431\u044B \u043F\u043E\u043A\u0443\u0440\u0438\u0442\u044C; stop smoking \u2014 \u0431\u0440\u043E\u0441\u0438\u0442\u044C.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 \u0438 \u0438\u043D\u0444\u0438\u043D\u0438\u0442\u0438\u0432"],
  ["en", "grammar", "B1", "Non-defining Relative Clauses", "\u041D\u0435\u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u043F\u0440\u0438\u0434\u0430\u0442\u043E\u0447\u043D\u044B\u0435 \u0432 \u0437\u0430\u043F\u044F\u0442\u044B\u0445", ", who/which ..., (\u043D\u0435\u043B\u044C\u0437\u044F that!)", "SQLite, which runs embedded in Node, needs no external server.", "\u0412 \u044D\u0442\u043E\u043C \u0442\u0438\u043F\u0435 \u043F\u0440\u0438\u0434\u0430\u0442\u043E\u0447\u043D\u044B\u0445 \u043D\u0435\u043B\u044C\u0437\u044F \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C that \u0438 \u043D\u0435\u043B\u044C\u0437\u044F \u043E\u043F\u0443\u0441\u043A\u0430\u0442\u044C \u0441\u043E\u044E\u0437.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "B1", "Too / Either / Neither / So Agreements", "\u041A\u0440\u0430\u0442\u043A\u0438\u0435 \u0441\u043E\u0433\u043B\u0430\u0441\u0438\u044F \u0441 \u0441\u043E\u0431\u0435\u0441\u0435\u0434\u043D\u0438\u043A\u043E\u043C", "So do I / Neither can I", "I love spaced repetition. \u2014 So do I!", "So + aux + S \u0434\u043B\u044F \u0443\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0439; Neither/Nor + aux + S \u0434\u043B\u044F \u043E\u0442\u0440\u0438\u0446\u0430\u043D\u0438\u0439.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  // ================= B2: 20 конструкций выше-среднего уровня =================
  ["en", "grammar", "B2", "Second Conditional", "\u041D\u0435\u0440\u0435\u0430\u043B\u044C\u043D\u043E\u0435 \u0443\u0441\u043B\u043E\u0432\u0438\u0435 \u0432 \u043D\u0430\u0441\u0442\u043E\u044F\u0449\u0435\u043C \u0438\u043B\u0438 \u0431\u0443\u0434\u0443\u0449\u0435\u043C", "If + Past Simple, would + V1", "If we had more memory, the cache would respond faster.", "\u0412 \u0444\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u043E\u043C \u0441\u0442\u0438\u043B\u0435 \u0434\u043B\u044F \u0433\u043B\u0430\u0433\u043E\u043B\u0430 be \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F were \u0434\u043B\u044F \u0432\u0441\u0435\u0445 \u043B\u0438\u0446.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0435"],
  ["en", "grammar", "B2", "Third Conditional", "\u0421\u043E\u0436\u0430\u043B\u0435\u043D\u0438\u0435 \u0438\u043B\u0438 \u0430\u043B\u044C\u0442\u0435\u0440\u043D\u0430\u0442\u0438\u0432\u043D\u044B\u0439 \u0441\u0446\u0435\u043D\u0430\u0440\u0438\u0439 \u0432 \u043F\u0440\u043E\u0448\u043B\u043E\u043C", "If + had + V3, would have + V3", "If I had studied earlier, I would have passed easily.", "\u041E\u0442\u043D\u043E\u0441\u0438\u0442\u0441\u044F \u0438\u0441\u043A\u043B\u044E\u0447\u0438\u0442\u0435\u043B\u044C\u043D\u043E \u043A \u0441\u043E\u0431\u044B\u0442\u0438\u044F\u043C, \u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u0443\u0436\u0435 \u043D\u0435 \u0438\u0437\u043C\u0435\u043D\u0438\u0442\u044C.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0435"],
  ["en", "grammar", "B2", "Wish / If only", "\u0412\u044B\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u0441\u043E\u0436\u0430\u043B\u0435\u043D\u0438\u044F \u043E \u043D\u0430\u0441\u0442\u043E\u044F\u0449\u0435\u043C \u0438\u043B\u0438 \u043F\u0440\u043E\u0448\u043B\u043E\u043C", "wish + Past Simple / had + V3", "I wish I had more time to practice speaking.", "Past Simple \u2014 \u043E \u043D\u0430\u0441\u0442\u043E\u044F\u0449\u0435\u043C; Past Perfect \u2014 \u043E \u043F\u0440\u043E\u0448\u043B\u043E\u043C.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C"],
  ["en", "grammar", "B2", "Modal Verbs of Deduction", "\u041F\u0440\u0435\u0434\u043F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u043E \u043D\u0430\u0441\u0442\u043E\u044F\u0449\u0435\u043C \u0438 \u043F\u0440\u043E\u0448\u043B\u043E\u043C", "must/might/can\u2019t + V1 / have + V3", "He must have memorized this list already.", "Must have V3 \u2014 \u043F\u043E\u0447\u0442\u0438 \u0443\u0432\u0435\u0440\u0435\u043D; might have V3 \u2014 \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E; can\u2019t have V3 \u2014 \u043D\u0435\u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C"],
  ["en", "grammar", "B2", "Negative Inversion", "\u0423\u0441\u0438\u043B\u0435\u043D\u0438\u0435 \u0432\u044B\u0441\u043A\u0430\u0437\u044B\u0432\u0430\u043D\u0438\u044F \u0432 \u0444\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u043E\u0439 \u0440\u0435\u0447\u0438", "Never/Not only + aux + S + V", "Not only is the system fast, but it is also modular.", "\u0427\u0430\u0441\u0442\u043E \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0432 \u0430\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u0438\u0445 \u0442\u0435\u043A\u0441\u0442\u0430\u0445 \u0438 \u0432\u044B\u0441\u0442\u0443\u043F\u043B\u0435\u043D\u0438\u044F\u0445.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "B2", "Mixed Conditionals", "\u0421\u043C\u0435\u0448\u0430\u043D\u043D\u043E\u0435 \u0443\u0441\u043B\u043E\u0432\u0438\u0435 (\u043F\u0440\u0438\u0447\u0438\u043D\u0430 \u0432 \u043F\u0440\u043E\u0448\u043B\u043E\u043C \u2192 \u0441\u043B\u0435\u0434\u0441\u0442\u0432\u0438\u0435 \u0441\u0435\u0439\u0447\u0430\u0441)", "If + had + V3, would + V1", "If we had added the index earlier, queries would be faster now.", "\u0422\u0430\u043A\u0436\u0435 \u0432\u043E\u0437\u043C\u043E\u0436\u0435\u043D \u043E\u0431\u0440\u0430\u0442\u043D\u044B\u0439 \u0442\u0438\u043F: If I spoke Japanese, I would have applied.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0435"],
  ["en", "grammar", "B2", "Future Continuous", "\u041F\u0440\u043E\u0446\u0435\u0441\u0441 \u0432 \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u044B\u0439 \u043C\u043E\u043C\u0435\u043D\u0442 \u0431\u0443\u0434\u0443\u0449\u0435\u0433\u043E", "will be + V-ing", "This time tomorrow, I will be defending my project.", "\u0427\u0430\u0441\u0442\u043E \u0441 \u043C\u0430\u0440\u043A\u0435\u0440\u0430\u043C\u0438 at 5 pm tomorrow, this time next week.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "B2", "Future Perfect", "\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0435, \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D\u043D\u043E\u0435 \u043A \u0441\u0440\u043E\u043A\u0443 \u0432 \u0431\u0443\u0434\u0443\u0449\u0435\u043C", "will have + V3", "By December, we will have learned six hundred cards.", "\u041A\u043B\u044E\u0447\u0435\u0432\u043E\u0439 \u043F\u0440\u0435\u0434\u043B\u043E\u0433 \u2014 by (by Friday, by then).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0432\u0440\u0435\u043C\u0435\u043D\u0430"],
  ["en", "grammar", "B2", "Causative: Have / Get Something Done", "\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0435, \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u043E\u0435 \u0434\u043B\u044F \u043D\u0430\u0441 \u043A\u0435\u043C-\u0442\u043E \u0434\u0440\u0443\u0433\u0438\u043C", "have/get + object + V3", "We had the architecture audited by a senior engineer.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 \u043E\u0431\u044B\u0447\u043D\u044B\u043C Past Perfect (had + V3 + object).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0437\u0430\u043B\u043E\u0433"],
  ["en", "grammar", "B2", "Impersonal Passive (It is said that)", "\u0411\u0435\u0437\u043B\u0438\u0447\u043D\u044B\u0435 \u043E\u0446\u0435\u043D\u043E\u0447\u043D\u044B\u0435 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u0438", "It is believed that ... / S is said to + V1", "Active recall is known to boost long-term retention.", "\u0425\u0430\u0440\u0430\u043A\u0442\u0435\u0440\u043D\u043E \u0434\u043B\u044F \u043D\u0430\u0443\u0447\u043D\u044B\u0445 \u0441\u0442\u0430\u0442\u0435\u0439, \u043E\u0442\u0447\u0451\u0442\u043E\u0432 \u0438 \u043D\u043E\u0432\u043E\u0441\u0442\u0435\u0439.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0437\u0430\u043B\u043E\u0433"],
  ["en", "grammar", "B2", "Should Have / Could Have + V3", "\u0423\u043F\u0440\u0451\u043A, \u0441\u043E\u0436\u0430\u043B\u0435\u043D\u0438\u0435 \u0438\u043B\u0438 \u0443\u043F\u0443\u0449\u0435\u043D\u043D\u0430\u044F \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u044C", "should/could + have + V3", "We should have validated numeric IDs from day one.", "Shouldn\u2019t have V3 \u2014 \u0437\u0440\u044F \u0441\u0434\u0435\u043B\u0430\u043B.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C"],
  ["en", "grammar", "B2", "Participle Clauses (Present / Past)", "\u0421\u043E\u043A\u0440\u0430\u0449\u0435\u043D\u0438\u0435 \u043F\u0440\u0438\u0434\u0430\u0442\u043E\u0447\u043D\u044B\u0445 \u043F\u0440\u0438\u0447\u0430\u0441\u0442\u0438\u0435\u043C", "V-ing ..., / V3 ...,", "Separated into three layers, the backend stays easy to test.", "\u041F\u043E\u0434\u043B\u0435\u0436\u0430\u0449\u0435\u0435 \u043E\u0431\u043E\u0438\u0445 \u0447\u0430\u0441\u0442\u0435\u0439 \u0434\u043E\u043B\u0436\u043D\u043E \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0442\u044C!", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "B2", "Cleft Sentences (It is ... that / What ... is)", "\u0412\u044B\u0434\u0435\u043B\u0435\u043D\u0438\u0435 \u043A\u043B\u044E\u0447\u0435\u0432\u043E\u0439 \u043C\u044B\u0441\u043B\u0438 \u0432 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0438", "What + S + V + is ... / It was X who ...", "What matters most is consistent daily repetition.", "\u042D\u0444\u0444\u0435\u043A\u0442\u043D\u044B\u0439 \u043F\u0440\u0438\u0451\u043C \u0434\u043B\u044F \u0443\u0441\u0442\u043D\u043E\u0439 \u0437\u0430\u0449\u0438\u0442\u044B \u0438 \u044D\u0441\u0441\u0435.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "B2", "Had Better / Would Rather", "\u041D\u0430\u0441\u0442\u043E\u044F\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0441\u043E\u0432\u0435\u0442 vs \u043B\u0438\u0447\u043D\u043E\u0435 \u043F\u0440\u0435\u0434\u043F\u043E\u0447\u0442\u0435\u043D\u0438\u0435", "had better + V1 / would rather + S + V2", "I would rather we kept the API strict and predictable.", "\u041F\u043E\u0441\u043B\u0435 had better \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0433\u043E\u043B\u044B\u0439 \u0438\u043D\u0444\u0438\u043D\u0438\u0442\u0438\u0432 \u0431\u0435\u0437 to.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C"],
  ["en", "grammar", "B2", "As if / As though + Past", "\u0421\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u0435 \u0441 \u043D\u0435\u0440\u0435\u0430\u043B\u044C\u043D\u044B\u043C \u043E\u0431\u0440\u0430\u0437\u043E\u043C", "as if + Past Simple / had + V3", "He debugs WebSockets as if he had written the RFC.", "\u041F\u043E\u0434\u0447\u0451\u0440\u043A\u0438\u0432\u0430\u0435\u0442 \u0433\u0438\u043F\u043E\u0442\u0435\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0438\u043B\u0438 \u043E\u0431\u0440\u0430\u0437\u043D\u044B\u0439 \u0445\u0430\u0440\u0430\u043A\u0442\u0435\u0440.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0435"],
  ["en", "grammar", "B2", "Reporting Verbs Patterns", "\u0413\u043B\u0430\u0433\u043E\u043B\u044B \u043F\u0435\u0440\u0435\u0441\u043A\u0430\u0437\u0430 \u0441 \u0440\u0430\u0437\u043D\u044B\u043C\u0438 \u043C\u043E\u0434\u0435\u043B\u044F\u043C\u0438", "suggest doing / deny doing / warn sb not to do", "The reviewer advised adding batch import support.", "\u0423\u0447\u0438\u0442\u0435 \u0433\u043B\u0430\u0433\u043E\u043B\u044B \u043A\u043E\u0441\u0432\u0435\u043D\u043D\u043E\u0439 \u0440\u0435\u0447\u0438 \u0441\u0440\u0430\u0437\u0443 \u0441 \u0438\u0445 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u0435\u0439.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043A\u043E\u0441\u0432\u0435\u043D\u043D\u0430\u044F \u0440\u0435\u0447\u044C"],
  ["en", "grammar", "B2", "Passive Gerund & Infinitive", "\u041F\u0430\u0441\u0441\u0438\u0432\u043D\u044B\u0439 \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 \u0438 \u0438\u043D\u0444\u0438\u043D\u0438\u0442\u0438\u0432", "being + V3 / to be + V3", "Users appreciate being notified of room invites.", "Every endpoint expects to be authenticated.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0437\u0430\u043B\u043E\u0433"],
  ["en", "grammar", "B2", "Needn\u2019t Have vs Didn\u2019t Need To", "\u0421\u0434\u0435\u043B\u0430\u043B \u0437\u0440\u044F vs \u043D\u0435 \u0431\u044B\u043B\u043E \u043D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u043E\u0441\u0442\u0438 \u0434\u0435\u043B\u0430\u0442\u044C", "needn\u2019t have V3 vs didn\u2019t need to V1", "You needn\u2019t have written stubs for German \u2014 it is self-add.", "Needn\u2019t have V3 \u0432\u0441\u0435\u0433\u0434\u0430 \u043E\u0437\u043D\u0430\u0447\u0430\u0435\u0442, \u0447\u0442\u043E \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u0432\u0441\u0451-\u0442\u0430\u043A\u0438 \u0441\u043E\u0432\u0435\u0440\u0448\u0438\u043B\u0438.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C"],
  ["en", "grammar", "B2", "Correlative Conjunctions (not only ... but also)", "\u041F\u0430\u0440\u043D\u044B\u0435 \u0441\u043E\u044E\u0437\u044B \u0441 \u0442\u043E\u0447\u043D\u044B\u043C \u043F\u0430\u0440\u0430\u043B\u043B\u0435\u043B\u0438\u0437\u043C\u043E\u043C", "either ... or / neither ... nor / not only ... but also", "The app is not only responsive but also fully accessible.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0444\u043E\u0440\u043C\u044B \u043F\u043E \u043E\u0431\u0435 \u0441\u0442\u043E\u0440\u043E\u043D\u044B \u0441\u043E\u044E\u0437\u0430 \u0434\u043E\u043B\u0436\u043D\u044B \u0431\u044B\u0442\u044C \u043E\u0434\u043D\u043E\u0440\u043E\u0434\u043D\u044B.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "B2", "Double Comparatives (The more ..., the better)", "\u041F\u0440\u043E\u043F\u043E\u0440\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u0430\u044F \u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E\u0441\u0442\u044C", "the + comp ..., the + comp ...", "The more consistently you review, the longer intervals grow.", "\u0412 \u043E\u0431\u0435\u0438\u0445 \u0447\u0430\u0441\u0442\u044F\u0445 \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u0435\u043D \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0451\u043D\u043D\u044B\u0439 \u0430\u0440\u0442\u0438\u043A\u043B\u044C the.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  // ================= C1: 20 продвинутых академических конструкций =================
  ["en", "grammar", "C1", "Inverted Conditionals (Had / Were / Should)", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0435 \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0435 \u0431\u0435\u0437 \u0441\u043E\u044E\u0437\u0430 if", "Had + S + V3 / Were + S + to V1 / Should + S + V1", "Had we skipped validation, malformed IDs would have crashed routes.", "\u0423\u043F\u043E\u0442\u0440\u0435\u0431\u043B\u044F\u0435\u0442\u0441\u044F \u0432 \u0430\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u043E\u043C, \u044E\u0440\u0438\u0434\u0438\u0447\u0435\u0441\u043A\u043E\u043C \u0438 \u0434\u0435\u043B\u043E\u0432\u043E\u043C \u0441\u0442\u0438\u043B\u0435.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0435"],
  ["en", "grammar", "C1", "Present Subjunctive (Mandative)", "\u0421\u043E\u0441\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u043D\u0430\u043A\u043B\u043E\u043D\u0435\u043D\u0438\u0435 \u043F\u043E\u0441\u043B\u0435 \u0433\u043B\u0430\u0433\u043E\u043B\u043E\u0432 \u0442\u0440\u0435\u0431\u043E\u0432\u0430\u043D\u0438\u044F", "suggest/insist/require that + S + V1 (bare)", "Security policy mandates that every password be hashed with scrypt.", "\u0414\u0430\u0436\u0435 \u0434\u043B\u044F he/she/it \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u043D\u0430\u0447\u0430\u043B\u044C\u043D\u0430\u044F \u0444\u043E\u0440\u043C\u0430 (be, not is; go, not goes).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C"],
  ["en", "grammar", "C1", "No sooner ... than / Hardly ... when", "\u041C\u0433\u043D\u043E\u0432\u0435\u043D\u043D\u0430\u044F \u0441\u043C\u0435\u043D\u0430 \u0441\u043E\u0431\u044B\u0442\u0438\u0439 \u0441 \u0438\u043D\u0432\u0435\u0440\u0441\u0438\u0435\u0439", "No sooner had + S + V3 than + V2", "No sooner had the patch merged than all seven tests passed.", "No sooner \u0441\u043E\u0447\u0435\u0442\u0430\u0435\u0442\u0441\u044F \u0441 than, hardly/scarcely \u2014 \u0441 when.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "C1", "Only after / Only when Inversion", "\u0418\u043D\u0432\u0435\u0440\u0441\u0438\u044F \u043F\u043E\u0441\u043B\u0435 \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0445 \u043E\u0431\u0441\u0442\u043E\u044F\u0442\u0435\u043B\u044C\u0441\u0442\u0432", "Only after/when/by ... + aux + S + V", "Only by isolating the DAL can unit tests stay fast.", "\u0418\u043D\u0432\u0435\u0440\u0441\u0438\u044F \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u0442\u0441\u044F \u0432 \u0433\u043B\u0430\u0432\u043D\u043E\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435, \u043D\u0435 \u0432 \u043F\u0440\u0438\u0434\u0430\u0442\u043E\u0447\u043D\u043E\u0435!", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "C1", "Little / Rarely / Seldom Inversion", "\u0418\u043D\u0432\u0435\u0440\u0441\u0438\u044F \u0441 \u043D\u0430\u0440\u0435\u0447\u0438\u044F\u043C\u0438 \u043C\u0430\u043B\u043E\u0439 \u0447\u0430\u0441\u0442\u043E\u0442\u044B", "Little/Rarely + aux + S + V", "Little did we realize how cleanly batch import helps.", "\u041F\u0440\u0438\u0434\u0430\u0451\u0442 \u0432\u044B\u0441\u043A\u0430\u0437\u044B\u0432\u0430\u043D\u0438\u044E \u0432\u044B\u0440\u0430\u0437\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0430\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0442\u043E\u043D.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "C1", "Absolute Participial Construction", "\u0410\u0431\u0441\u043E\u043B\u044E\u0442\u043D\u044B\u0439 \u043F\u0440\u0438\u0447\u0430\u0441\u0442\u043D\u044B\u0439 \u043E\u0431\u043E\u0440\u043E\u0442 \u0441\u043E \u0441\u0432\u043E\u0438\u043C \u043F\u043E\u0434\u043B\u0435\u0436\u0430\u0449\u0438\u043C", "N + V-ing / V3, S + V", "All migrations having completed, the server began accepting traffic.", "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0434\u043B\u044F \u0441\u0436\u0430\u0442\u043E\u0433\u043E \u0438\u0437\u043B\u043E\u0436\u0435\u043D\u0438\u044F \u043E\u0431\u0441\u0442\u043E\u044F\u0442\u0435\u043B\u044C\u0441\u0442\u0432 \u0432 \u043D\u0430\u0443\u0447\u043D\u043E\u043C \u0442\u0435\u043A\u0441\u0442\u0435.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "C1", "All / What Cleft with Verb Highlight", "\u0420\u0430\u0441\u0449\u0435\u043F\u043B\u0451\u043D\u043D\u043E\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u0434\u043B\u044F \u0444\u043E\u043A\u0443\u0441\u0430 \u043D\u0430 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0438", "All S did was + (to) V1 / What happens is that ...", "All the controller does is delegate validation to the service.", "\u0423\u0431\u0438\u0440\u0430\u0435\u0442 \u043B\u0438\u0448\u043D\u044E\u044E \u043D\u0430\u0433\u0440\u0443\u0437\u043A\u0443 \u0438 \u0430\u043A\u0446\u0435\u043D\u0442\u0438\u0440\u0443\u0435\u0442 \u043A\u043B\u044E\u0447\u0435\u0432\u0443\u044E \u043E\u043F\u0435\u0440\u0430\u0446\u0438\u044E.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "C1", "Nominalization in Academic Style", "\u041D\u043E\u043C\u0438\u043D\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F (\u0433\u043B\u0430\u0433\u043E\u043B \u2192 \u0430\u0431\u0441\u0442\u0440\u0430\u043A\u0442\u043D\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435)", "decide \u2192 make a decision; retain \u2192 retention", "Consistent verification ensures reliable data integrity.", "\u041F\u043E\u0432\u044B\u0448\u0430\u0435\u0442 \u043F\u043B\u043E\u0442\u043D\u043E\u0441\u0442\u044C \u0438 \u0444\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C \u0434\u0438\u043F\u043B\u043E\u043C\u043D\u043E\u0433\u043E \u0442\u0435\u043A\u0441\u0442\u0430.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0442\u0438\u043B\u044C \u0438 \u0434\u0438\u0441\u043A\u0443\u0440\u0441"],
  ["en", "grammar", "C1", "Hedging in Research Writing", "\u0410\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u043E\u0435 \u0441\u043C\u044F\u0433\u0447\u0435\u043D\u0438\u0435 \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u0447\u043D\u044B\u0445 \u0443\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0439", "appear to / tend to / seem likely to / suggest that", "The metrics appear to indicate a strong retention gain.", "\u0417\u0430\u0449\u0438\u0449\u0430\u0435\u0442 \u0432\u044B\u0432\u043E\u0434\u044B \u043E\u0442 \u0438\u0437\u0431\u044B\u0442\u043E\u0447\u043D\u043E\u0439 \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u0447\u043D\u043E\u0441\u0442\u0438 \u043F\u0440\u0438 \u0440\u0435\u0446\u0435\u043D\u0437\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0438.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0442\u0438\u043B\u044C \u0438 \u0434\u0438\u0441\u043A\u0443\u0440\u0441"],
  ["en", "grammar", "C1", "Ellipsis & Substitution (do so / one)", "\u0418\u0437\u0431\u0435\u0436\u0430\u043D\u0438\u0435 \u043F\u043E\u0432\u0442\u043E\u0440\u043E\u0432 \u0447\u0435\u0440\u0435\u0437 \u0437\u0430\u043C\u0435\u0449\u0435\u043D\u0438\u0435", "do so / if so / not only ... so", "Users who wish to export data may do so from the admin panel.", "Do so \u0444\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u0435\u0435, \u0447\u0435\u043C \u043F\u0440\u043E\u0441\u0442\u043E do it.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0442\u0438\u043B\u044C \u0438 \u0434\u0438\u0441\u043A\u0443\u0440\u0441"],
  ["en", "grammar", "C1", "Reduced Relative Clauses", "\u0421\u0432\u0451\u0440\u043D\u0443\u0442\u044B\u0435 \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u043F\u0440\u0438\u0434\u0430\u0442\u043E\u0447\u043D\u044B\u0435", "N + V-ing (active) / V3 (passive)", "Entries added from the catalog retain their grammar notes.", "\u041F\u043E\u0437\u0432\u043E\u043B\u044F\u0435\u0442 \u0441\u043E\u043A\u0440\u0430\u0449\u0430\u0442\u044C which are added / who use.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "C1", "Preposition + Which / Whom (Formal)", "\u041E\u0444\u0438\u0446\u0438\u0430\u043B\u044C\u043D\u044B\u0435 \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u0441 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u043E\u043C \u0441\u043F\u0435\u0440\u0435\u0434\u0438", "prep + which/whom + S + V", "The dataset on which the tests rely covers levels A1 to C1.", "That \u043F\u043E\u0441\u043B\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 \u0443\u043F\u043E\u0442\u0440\u0435\u0431\u043B\u044F\u0442\u044C \u0437\u0430\u043F\u0440\u0435\u0449\u0435\u043D\u043E.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0438"],
  ["en", "grammar", "C1", "Perfect Infinitive & Perfect Gerund", "\u0412\u044B\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u043F\u0440\u0435\u0434\u0448\u0435\u0441\u0442\u0432\u043E\u0432\u0430\u043D\u0438\u044F \u0432 \u0438\u043D\u0444\u0438\u043D\u0438\u0442\u0438\u0432\u0435/\u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0438", "to have + V3 / having + V3", "She is proud of having authored a modular thesis.", "\u041F\u043E\u0434\u0447\u0451\u0440\u043A\u0438\u0432\u0430\u0435\u0442, \u0447\u0442\u043E \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u0443\u0436\u0435 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u043E\u0441\u044C \u0434\u043E \u043C\u043E\u043C\u0435\u043D\u0442\u0430 \u043E\u0441\u043D\u043E\u0432\u043D\u043E\u0433\u043E \u0433\u043B\u0430\u0433\u043E\u043B\u0430.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 \u0438 \u0438\u043D\u0444\u0438\u043D\u0438\u0442\u0438\u0432"],
  ["en", "grammar", "C1", "Concession: Adj/Adv + as/though", "\u0423\u0441\u0442\u0443\u043F\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u043E\u0431\u043E\u0440\u043E\u0442 \u0441 \u0432\u044B\u043D\u043E\u0441\u043E\u043C \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0435\u043D\u0438\u044F", "Adj/Adv + as/though + S + V", "Complex as Japanese syntax may be, segmentation solves it.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0438 \u0432\u044B\u0440\u0430\u0437\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0430\u043D\u0430\u043B\u043E\u0433 \u0445\u043E\u0442\u044F (although).", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0442\u0438\u043B\u044C \u0438 \u0434\u0438\u0441\u043A\u0443\u0440\u0441"],
  ["en", "grammar", "C1", "Provided that / As long as / On condition that", "\u041E\u0433\u0440\u0430\u043D\u0438\u0447\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0435 \u0441\u043E\u044E\u0437\u044B", "provided (that) + Present Simple", "Any host can deploy locally provided Docker is installed.", "\u0421\u0438\u043B\u044C\u043D\u0435\u0435 \u0438 \u0442\u043E\u0447\u043D\u0435\u0435 \u043F\u0440\u043E\u0441\u0442\u043E\u0433\u043E if \u0432 \u0442\u0435\u0445\u043D\u0438\u0447\u0435\u0441\u043A\u0438\u0445 \u0441\u043F\u0435\u0446\u0438\u0444\u0438\u043A\u0430\u0446\u0438\u044F\u0445.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0435"],
  ["en", "grammar", "C1", "But for / Without + Counterfactual", "\u0421\u043A\u0440\u044B\u0442\u043E\u0435 \u0443\u0441\u043B\u043E\u0432\u0438\u0435 \u0447\u0435\u0440\u0435\u0437 \u043F\u0440\u0435\u0434\u043B\u043E\u0433 \xAB\u0435\u0441\u043B\u0438 \u0431\u044B \u043D\u0435\xBB", "But for + N, S + would (have) + V", "But for prepared statements, the query would be vulnerable.", "\u0417\u0430\u043C\u0435\u043D\u044F\u0435\u0442 \u0434\u043B\u0438\u043D\u043D\u043E\u0435 If it had not been for...", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0435"],
  ["en", "grammar", "C1", "So + Adj + Be + S + That (Inversion)", "\u0418\u043D\u0432\u0435\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u0430\u044F \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F \u0441\u0442\u0435\u043F\u0435\u043D\u0438", "So + adj + aux + S + that ...", "So clean is the paper palette that long sessions feel effortless.", "\u041A\u043B\u0430\u0441\u0441\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043F\u0440\u0438\u0451\u043C C1 \u0434\u043B\u044F \u0440\u0438\u0442\u043E\u0440\u0438\u0447\u0435\u0441\u043A\u043E\u0433\u043E \u0430\u043A\u0446\u0435\u043D\u0442\u0430.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"],
  ["en", "grammar", "C1", "Be Bound To / Be Prone To / Be Likely To", "\u0422\u043E\u043D\u043A\u0438\u0435 \u0433\u0440\u0430\u0434\u0430\u0446\u0438\u0438 \u0432\u0435\u0440\u043E\u044F\u0442\u043D\u043E\u0441\u0442\u0438 \u0438 \u0441\u043A\u043B\u043E\u043D\u043D\u043E\u0441\u0442\u0438", "be bound to (\u043D\u0435\u0438\u0437\u0431\u0435\u0436\u043D\u043E) / be prone to (\u0441\u043A\u043B\u043E\u043D\u0435\u043D \u043A \u043F\u043B\u043E\u0445\u043E\u043C\u0443)", "Manual copying is prone to errors; automation is bound to help.", "Prone to \u043E\u0431\u044B\u0447\u043D\u043E \u043E\u0442\u043D\u043E\u0441\u0438\u0442\u0441\u044F \u043A \u043D\u0435\u0436\u0435\u043B\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u043C \u0441\u043E\u0431\u044B\u0442\u0438\u044F\u043C.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u043C\u043E\u0434\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C"],
  ["en", "grammar", "C1", "Discourse Markers (Conversely / Furthermore)", "\u041C\u0430\u0440\u043A\u0435\u0440\u044B \u0441\u0432\u044F\u0437\u043D\u043E\u0441\u0442\u0438 \u0430\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u043E\u0433\u043E \u0442\u0435\u043A\u0441\u0442\u0430", "Furthermore, / Conversely, / Nevertheless, / Hence,", "Cramming fades fast; conversely, spaced reviews build intuition.", "\u041E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E \u043E\u0442\u0434\u0435\u043B\u044F\u044E\u0442\u0441\u044F \u0437\u0430\u043F\u044F\u0442\u043E\u0439 \u0432 \u043D\u0430\u0447\u0430\u043B\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u044F.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0442\u0438\u043B\u044C \u0438 \u0434\u0438\u0441\u043A\u0443\u0440\u0441"],
  ["en", "grammar", "C1", "Fronting of Negative/Place Phrases", "\u0422\u0435\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u043E\u0435 \u0432\u044B\u0434\u0432\u0438\u0436\u0435\u043D\u0438\u0435 \u0444\u0440\u0430\u0437\u044B \u0432 \u043D\u0430\u0447\u0430\u043B\u043E \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u044F", "Nowhere / Under no circumstances + aux + S + V", "Under no circumstances should correct answers leave the server.", "\u041E\u0434\u043D\u043E \u0438\u0437 \u0441\u0430\u043C\u044B\u0445 \u0441\u0442\u0440\u043E\u0433\u0438\u0445 \u043F\u0440\u0430\u0432\u0438\u043B \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438 \u0438 \u0441\u0442\u0438\u043B\u044F C1.", "\u0413\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430: \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441"]
];

// server/dal/catalog/enWordsA1A2.ts
var EN_WORDS_A1_A2 = [
  // ================= A1: 100 базовых слов =================
  // Учёба и привычки (20)
  ["en", "word", "A1", "schedule", "\u0440\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435, \u0433\u0440\u0430\u0444\u0438\u043A", "[\u02C8sked\u0292.u\u02D0l]", "Check your class schedule before Monday morning.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B; \u0431\u0440\u0438\u0442. [\u02C8\u0283ed.ju\u02D0l].", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "habit", "\u043F\u0440\u0438\u0432\u044B\u0447\u043A\u0430", "[\u02C8h\xE6b.\u026At]", "Reading every night is a useful habit.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: make a habit of.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "answer", "\u043E\u0442\u0432\u0435\u0442; \u043E\u0442\u0432\u0435\u0447\u0430\u0442\u044C", "[\u02C8\u0251\u02D0n.s\u0259r]", "Please write your answer in the notebook.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "question", "\u0432\u043E\u043F\u0440\u043E\u0441; \u0441\u043F\u0440\u0430\u0448\u0438\u0432\u0430\u0442\u044C", "[\u02C8kwes.t\u0283\u0259n]", "She asked a clear question after the lecture.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: ask a question.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "mistake", "\u043E\u0448\u0438\u0431\u043A\u0430", "[m\u026A\u02C8ste\u026Ak]", "Everyone makes mistakes when learning a language.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: make a mistake (\u043D\u0435 do).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "remember", "\u043F\u043E\u043C\u043D\u0438\u0442\u044C, \u0432\u0441\u043F\u043E\u043C\u0438\u043D\u0430\u0442\u044C", "[r\u026A\u02C8mem.b\u0259r]", "I always remember this word with an example.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 forget.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "forget", "\u0437\u0430\u0431\u044B\u0432\u0430\u0442\u044C", "[f\u0259\u02C8\u0261et]", "Do not forget to save your progress.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B: forget \u2013 forgot \u2013 forgotten.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "explain", "\u043E\u0431\u044A\u044F\u0441\u043D\u044F\u0442\u044C", "[\u026Ak\u02C8sple\u026An]", "Could you explain this rule again?", "\u0413\u043B\u0430\u0433\u043E\u043B: explain something to someone.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "understand", "\u043F\u043E\u043D\u0438\u043C\u0430\u0442\u044C", "[\u02CC\u028Cn.d\u0259\u02C8st\xE6nd]", "I understand the main idea of the text.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B: understand \u2013 understood \u2013 understood.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "notebook", "\u0442\u0435\u0442\u0440\u0430\u0434\u044C, \u0431\u043B\u043E\u043A\u043D\u043E\u0442", "[\u02C8n\u0259\u028At.b\u028Ak]", "Keep new phrases inside your notebook.", "\u0418\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "dictionary", "\u0441\u043B\u043E\u0432\u0430\u0440\u044C", "[\u02C8d\u026Ak.\u0283\u0259n.\u0259r.i]", "Look up the stress in a dictionary.", "\u041C\u043D. \u0447. \u2014 dictionaries.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "lesson", "\u0443\u0440\u043E\u043A, \u0437\u0430\u043D\u044F\u0442\u0438\u0435", "[\u02C8les.\u0259n]", "Today we reviewed the first lesson.", "\u0423\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u043E\u0435 \u0432\u044B\u0440\u0430\u0436\u0435\u043D\u0438\u0435: learn a lesson.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "homework", "\u0434\u043E\u043C\u0430\u0448\u043D\u0435\u0435 \u0437\u0430\u0434\u0430\u043D\u0438\u0435", "[\u02C8h\u0259\u028Am.w\u025C\u02D0k]", "He finished his homework before dinner.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 (do homework).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "exam", "\u044D\u043A\u0437\u0430\u043C\u0435\u043D", "[\u026A\u0261\u02C8z\xE6m]", "The final exam starts at nine o\u2019clock.", "\u0421\u043E\u043A\u0440\u0430\u0449\u0435\u043D\u0438\u0435 \u043E\u0442 examination; take/pass an exam.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "library", "\u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0430", "[\u02C8la\u026A.br\u0259r.i]", "The library opens early on weekdays.", "\u041C\u043D. \u0447. \u2014 libraries.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "student", "\u0441\u0442\u0443\u0434\u0435\u043D\u0442, \u0443\u0447\u0435\u043D\u0438\u043A", "[\u02C8stju\u02D0.d\u0259nt]", "Every student has a personal card deck.", "\u0418\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "teacher", "\u0443\u0447\u0438\u0442\u0435\u043B\u044C, \u043F\u0440\u0435\u043F\u043E\u0434\u0430\u0432\u0430\u0442\u0435\u043B\u044C", "[\u02C8ti\u02D0.t\u0283\u0259r]", "Our teacher gave clear grammar examples.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 teach.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "language", "\u044F\u0437\u044B\u043A (\u0440\u0435\u0447\u044C)", "[\u02C8l\xE6\u014B.\u0261w\u026Ad\u0292]", "Practice makes any language feel natural.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u044F: native/foreign language.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "sentence", "\u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435", "[\u02C8sen.t\u0259ns]", "Write one short sentence with each verb.", "\u0422\u0430\u043A\u0436\u0435 \u043E\u0437\u043D\u0430\u0447\u0430\u0435\u0442 \xAB\u043F\u0440\u0438\u0433\u043E\u0432\u043E\u0440\xBB \u0432 \u044E\u0440\u0438\u0441\u043F\u0440\u0443\u0434\u0435\u043D\u0446\u0438\u0438.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "practice", "\u043F\u0440\u0430\u043A\u0442\u0438\u043A\u0430; \u043F\u0440\u0430\u043A\u0442\u0438\u043A\u043E\u0432\u0430\u0442\u044C\u0441\u044F", "[\u02C8pr\xE6k.t\u026As]", "Ten minutes of practice every day works well.", "\u0412 \u0431\u0440\u0438\u0442. \u0430\u043D\u0433\u043B. \u0433\u043B\u0430\u0433\u043E\u043B \u043F\u0438\u0448\u0435\u0442\u0441\u044F practise.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  // Повседневная жизнь и быт (20)
  ["en", "word", "A1", "borrow", "\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C (\u0432\u0437\u044F\u0442\u044C \u0432\u0437\u0430\u0439\u043C\u044B)", "[\u02C8b\u0252r.\u0259\u028A]", "Can I borrow your dictionary for ten minutes?", "\u0412\u0437\u044F\u0442\u044C \u0443 \u043A\u043E\u0433\u043E-\u0442\u043E (borrow from). \u0414\u0430\u0442\u044C \u2014 lend.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "quiet", "\u0442\u0438\u0445\u0438\u0439, \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u044B\u0439", "[\u02C8kwa\u026A.\u0259t]", "The library is very quiet in the morning.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 quite (\u0434\u043E\u0432\u043E\u043B\u044C\u043D\u043E).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "choose", "\u0432\u044B\u0431\u0438\u0440\u0430\u0442\u044C", "[t\u0283u\u02D0z]", "Choose the topic you want to practice today.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B: choose \u2013 chose \u2013 chosen.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "ready", "\u0433\u043E\u0442\u043E\u0432\u044B\u0439", "[\u02C8red.i]", "Are you ready to start the quiz?", "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F: be ready to + V1 / for + N.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "early", "\u0440\u0430\u043D\u043D\u0438\u0439; \u0440\u0430\u043D\u043E", "[\u02C8\u025C\u02D0.li]", "He wakes up early to review flashcards.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 late.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "useful", "\u043F\u043E\u043B\u0435\u0437\u043D\u044B\u0439", "[\u02C8ju\u02D0s.f\u0259l]", "Short daily sessions are very useful.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 useless.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "begin", "\u043D\u0430\u0447\u0438\u043D\u0430\u0442\u044C", "[b\u026A\u02C8\u0261\u026An]", "Let us begin with ten simple cards.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B: begin \u2013 began \u2013 begun.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "finish", "\u0437\u0430\u043A\u0430\u043D\u0447\u0438\u0432\u0430\u0442\u044C", "[\u02C8f\u026An.\u026A\u0283]", "We will finish this chapter by Friday.", "\u041F\u043E\u0441\u043B\u0435 finish \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 (finish reading).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "neighbor", "\u0441\u043E\u0441\u0435\u0434", "[\u02C8ne\u026A.b\u0259r]", "My neighbor studies French in the evening.", "\u0411\u0440\u0438\u0442. \u043D\u0430\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u2014 neighbour.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "message", "\u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435", "[\u02C8mes.\u026Ad\u0292]", "Send me a message when you arrive.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: leave/send a message.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "morning", "\u0443\u0442\u0440\u043E", "[\u02C8m\u0254\u02D0.n\u026A\u014B]", "I review twenty words every morning.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: in the morning.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "evening", "\u0432\u0435\u0447\u0435\u0440", "[\u02C8i\u02D0v.n\u026A\u014B]", "They walk in the park each evening.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: in the evening.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "weekend", "\u0432\u044B\u0445\u043E\u0434\u043D\u044B\u0435", "[\u02CCwi\u02D0k\u02C8end]", "We rest and read on the weekend.", "\u0411\u0440\u0438\u0442.: at the weekend; \u0430\u043C\u0435\u0440.: on the weekend.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "tomorrow", "\u0437\u0430\u0432\u0442\u0440\u0430", "[t\u0259\u02C8m\u0252r.\u0259\u028A]", "Tomorrow we will start the new unit.", "\u0423\u043F\u043E\u0442\u0440\u0435\u0431\u043B\u044F\u0435\u0442\u0441\u044F \u0431\u0435\u0437 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 on.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "yesterday", "\u0432\u0447\u0435\u0440\u0430", "[\u02C8jes.t\u0259.de\u026A]", "I added five new verbs yesterday.", "\u041C\u0430\u0440\u043A\u0435\u0440 \u0432\u0440\u0435\u043C\u0435\u043D\u0438 Past Simple.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "breakfast", "\u0437\u0430\u0432\u0442\u0440\u0430\u043A", "[\u02C8brek.f\u0259st]", "We always eat breakfast together.", "\u0411\u0435\u0437 \u0430\u0440\u0442\u0438\u043A\u043B\u044F \u0432 have breakfast.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "kitchen", "\u043A\u0443\u0445\u043D\u044F", "[\u02C8k\u026At\u0283.\u026An]", "There is fresh tea in the kitchen.", "\u0418\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "window", "\u043E\u043A\u043D\u043E", "[\u02C8w\u026An.d\u0259\u028A]", "Open the window for some fresh air.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: look out of the window.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "weather", "\u043F\u043E\u0433\u043E\u0434\u0430", "[\u02C8we\xF0.\u0259r]", "The weather is sunny and warm today.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 (\u0431\u0435\u0437 \u0430\u0440\u0442\u0438\u043A\u043B\u044F a).", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "clothes", "\u043E\u0434\u0435\u0436\u0434\u0430", "[kl\u0259\u028A\xF0z]", "Pack warm clothes for the trip.", "\u0412\u0441\u0435\u0433\u0434\u0430 \u043C\u043D\u043E\u0436\u0435\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0433\u043E \u0447\u0438\u0441\u043B\u0430.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  // Город, путешествия и транспорт (20)
  ["en", "word", "A1", "trip", "\u043F\u043E\u0435\u0437\u0434\u043A\u0430, \u043F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u0435", "[tr\u026Ap]", "We planned a weekend trip to Kyoto.", "\u041A\u043E\u0440\u043E\u0442\u043A\u0430\u044F \u043F\u043E\u0435\u0437\u0434\u043A\u0430; \u0434\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u0430\u044F \u2014 journey.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "ticket", "\u0431\u0438\u043B\u0435\u0442", "[\u02C8t\u026Ak.\u026At]", "Buy a train ticket online to save time.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: one-way / round-trip ticket.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "airport", "\u0430\u044D\u0440\u043E\u043F\u043E\u0440\u0442", "[\u02C8e\u0259.p\u0254\u02D0t]", "Reach the airport two hours early.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: at the airport.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "station", "\u0441\u0442\u0430\u043D\u0446\u0438\u044F, \u0432\u043E\u043A\u0437\u0430\u043B", "[\u02C8ste\u026A.\u0283\u0259n]", "The bus stops near the main station.", "Train/bus/metro station.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "bridge", "\u043C\u043E\u0441\u0442", "[br\u026Ad\u0292]", "Walk across the wooden bridge to the park.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: cross a bridge.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "street", "\u0443\u043B\u0438\u0446\u0430", "[stri\u02D0t]", "Our cafe sits on a narrow street.", "\u0411\u0440\u0438\u0442.: in the street; \u0430\u043C\u0435\u0440.: on the street.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "corner", "\u0443\u0433\u043E\u043B", "[\u02C8k\u0254\u02D0.n\u0259r]", "Turn left at the corner after the bank.", "In the corner (\u0432\u043D\u0443\u0442\u0440\u0438), on/at the corner (\u0441\u043D\u0430\u0440\u0443\u0436\u0438).", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "map", "\u043A\u0430\u0440\u0442\u0430", "[m\xE6p]", "Look at the map before leaving the hotel.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: on the map.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "hotel", "\u043E\u0442\u0435\u043B\u044C, \u0433\u043E\u0441\u0442\u0438\u043D\u0438\u0446\u0430", "[h\u0259\u028A\u02C8tel]", "The hotel is five minutes from the sea.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: stay at/in a hotel.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "museum", "\u043C\u0443\u0437\u0435\u0439", "[mju\u02D0\u02C8zi\u02D0.\u0259m]", "The art museum closes at six.", "\u0418\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "market", "\u0440\u044B\u043D\u043E\u043A, \u043C\u0430\u0433\u0430\u0437\u0438\u043D", "[\u02C8m\u0251\u02D0.k\u026At]", "We bought fruit at the morning market.", "\u0422\u0430\u043A\u0436\u0435 \u043E\u0437\u043D\u0430\u0447\u0430\u0435\u0442 \u044D\u043A\u043E\u043D\u043E\u043C\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0440\u044B\u043D\u043E\u043A.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "garden", "\u0441\u0430\u0434", "[\u02C8\u0261\u0251\u02D0.d\u0259n]", "The temple garden looks peaceful after rain.", "\u0412 \u0421\u0428\u0410 \u0447\u0430\u0449\u0435 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F yard \u0443 \u0434\u043E\u043C\u0430.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "river", "\u0440\u0435\u043A\u0430", "[\u02C8r\u026Av.\u0259r]", "The city lies along a calm river.", "\u041F\u0435\u0440\u0435\u0434 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F\u043C\u0438 \u0440\u0435\u043A \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0430\u0440\u0442\u0438\u043A\u043B\u044C the.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "mountain", "\u0433\u043E\u0440\u0430", "[\u02C8ma\u028An.t\u026An]", "We saw snow on the distant mountain.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: climb a mountain.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "forest", "\u043B\u0435\u0441", "[\u02C8f\u0252r.\u026Ast]", "A narrow path leads through the forest.", "\u0418\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "passport", "\u043F\u0430\u0441\u043F\u043E\u0440\u0442", "[\u02C8p\u0251\u02D0s.p\u0254\u02D0t]", "Keep your passport in your front pocket.", "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u043E \u0434\u043B\u044F \u043C\u0435\u0436\u0434\u0443\u043D\u0430\u0440\u043E\u0434\u043D\u044B\u0445 \u043F\u043E\u0435\u0437\u0434\u043E\u043A.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "suitcase", "\u0447\u0435\u043C\u043E\u0434\u0430\u043D", "[\u02C8su\u02D0t.ke\u026As]", "Her suitcase is light and easy to carry.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: pack a suitcase.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "subway", "\u043C\u0435\u0442\u0440\u043E", "[\u02C8s\u028Cb.we\u026A]", "Taking the subway avoids traffic jams.", "\u0412 \u041B\u043E\u043D\u0434\u043E\u043D\u0435 \u2014 Underground / Tube.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "bicycle", "\u0432\u0435\u043B\u043E\u0441\u0438\u043F\u0435\u0434", "[\u02C8ba\u026A.s\u026A.k\u0259l]", "Many students ride a bicycle to campus.", "\u0420\u0430\u0437\u0433\u043E\u0432\u043E\u0440\u043D\u043E\u0435 \u0441\u043E\u043A\u0440\u0430\u0449\u0435\u043D\u0438\u0435 \u2014 bike.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "address", "\u0430\u0434\u0440\u0435\u0441", "[\u0259\u02C8dres]", "Write down your home address clearly.", "\u0410\u043C\u0435\u0440. \u0443\u0434\u0430\u0440\u0435\u043D\u0438\u0435 \u043D\u0430 \u043F\u0435\u0440\u0432\u044B\u0439 \u0438\u043B\u0438 \u0432\u0442\u043E\u0440\u043E\u0439 \u0441\u043B\u043E\u0433.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  // Люди, действия и базовые прилагательные (20)
  ["en", "word", "A1", "friend", "\u0434\u0440\u0443\u0433, \u043F\u043E\u0434\u0440\u0443\u0433\u0430", "[frend]", "Invite a friend to play a live quiz.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: make friends with.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "family", "\u0441\u0435\u043C\u044C\u044F", "[\u02C8f\xE6m.\u0259l.i]", "My family celebrates holidays together.", "\u0421\u043E\u0431\u0438\u0440\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0441\u0443\u0449. (\u0432 \u0435\u0434. \u0438\u043B\u0438 \u043C\u043D. \u0447.).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "smile", "\u0443\u043B\u044B\u0431\u043A\u0430; \u0443\u043B\u044B\u0431\u0430\u0442\u044C\u0441\u044F", "[sma\u026Al]", "A warm smile makes guests feel welcome.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: smile at someone.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "listen", "\u0441\u043B\u0443\u0448\u0430\u0442\u044C", "[\u02C8l\u026As.\u0259n]", "Listen carefully to the audio clip.", "\u0412\u0441\u0435\u0433\u0434\u0430 \u0441 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u043E\u043C to (listen to music).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "speak", "\u0433\u043E\u0432\u043E\u0440\u0438\u0442\u044C, \u0440\u0430\u0437\u0433\u043E\u0432\u0430\u0440\u0438\u0432\u0430\u0442\u044C", "[spi\u02D0k]", "Can you speak a little more slowly?", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B: speak \u2013 spoke \u2013 spoken.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "invite", "\u043F\u0440\u0438\u0433\u043B\u0430\u0448\u0430\u0442\u044C", "[\u026An\u02C8va\u026At]", "We want to invite Elena to the room.", "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F: invite someone to do something.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "share", "\u0434\u0435\u043B\u0438\u0442\u044C\u0441\u044F", "[\u0283e\u0259r]", "Share your favorite notes with classmates.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: share something with someone.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "help", "\u043F\u043E\u043C\u043E\u0449\u044C; \u043F\u043E\u043C\u043E\u0433\u0430\u0442\u044C", "[help]", "Short hints help learners remember faster.", "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F: help someone (to) do something.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "thank", "\u0431\u043B\u0430\u0433\u043E\u0434\u0430\u0440\u0438\u0442\u044C", "[\u03B8\xE6\u014Bk]", "Thank you for your honest feedback.", "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F: thank someone for something.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "agree", "\u0441\u043E\u0433\u043B\u0430\u0448\u0430\u0442\u044C\u0441\u044F", "[\u0259\u02C8\u0261ri\u02D0]", "I agree with your plan for today.", "\u0413\u043B\u0430\u0433\u043E\u043B (\u043D\u0435 be agree!): agree with someone.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "wait", "\u0436\u0434\u0430\u0442\u044C", "[we\u026At]", "Wait a moment while the page loads.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: wait for someone/something.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "arrive", "\u043F\u0440\u0438\u0431\u044B\u0432\u0430\u0442\u044C, \u043F\u0440\u0438\u0435\u0437\u0436\u0430\u0442\u044C", "[\u0259\u02C8ra\u026Av]", "The train will arrive at seven sharp.", "Arrive in (\u0433\u043E\u0440\u043E\u0434/\u0441\u0442\u0440\u0430\u043D\u0430), arrive at (\u0437\u0434\u0430\u043D\u0438\u0435).", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "leave", "\u0443\u0445\u043E\u0434\u0438\u0442\u044C, \u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C", "[li\u02D0v]", "She leaves home at eight every day.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B: leave \u2013 left \u2013 left.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "bring", "\u043F\u0440\u0438\u043D\u043E\u0441\u0438\u0442\u044C", "[br\u026A\u014B]", "Please bring your laptop to the seminar.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B: bring \u2013 brought \u2013 brought.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "carry", "\u043D\u0435\u0441\u0442\u0438, \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u0442\u044C", "[\u02C8k\xE6r.i]", "He carried two heavy boxes upstairs.", "\u0412 Past: carried.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "spend", "\u0442\u0440\u0430\u0442\u0438\u0442\u044C (\u0432\u0440\u0435\u043C\u044F/\u0434\u0435\u043D\u044C\u0433\u0438)", "[spend]", "Do not spend hours on one rule.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B: spend \u2013 spent \u2013 spent.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "change", "\u043C\u0435\u043D\u044F\u0442\u044C; \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0435", "[t\u0283e\u026And\u0292]", "You can change the language in the header.", "\u0422\u0430\u043A\u0436\u0435 \u043E\u0437\u043D\u0430\u0447\u0430\u0435\u0442 \xAB\u0441\u0434\u0430\u0447\u0430\xBB \u0432 \u043C\u0430\u0433\u0430\u0437\u0438\u043D\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "close", "\u0437\u0430\u043A\u0440\u044B\u0432\u0430\u0442\u044C; \u0431\u043B\u0438\u0437\u043A\u0438\u0439", "[kl\u0259\u028Az]", "Close the tab after saving your changes.", "\u041A\u0430\u043A \u043F\u0440\u0438\u043B\u0430\u0433. \xAB\u0431\u043B\u0438\u0437\u043A\u0438\u0439\xBB \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F [kl\u0259\u028As].", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "clean", "\u0447\u0438\u0441\u0442\u044B\u0439; \u0443\u0431\u0438\u0440\u0430\u0442\u044C", "[kli\u02D0n]", "Keep your workspace clean and calm.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 dirty.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "simple", "\u043F\u0440\u043E\u0441\u0442\u043E\u0439", "[\u02C8s\u026Am.p\u0259l]", "Start with simple words before idioms.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 complex / complicated.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  // Характеристики, время и базовые технологии (20)
  ["en", "word", "A1", "important", "\u0432\u0430\u0436\u043D\u044B\u0439", "[\u026Am\u02C8p\u0254\u02D0.t\u0259nt]", "Daily review is important for memory.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 importance.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "difficult", "\u0442\u0440\u0443\u0434\u043D\u044B\u0439, \u0441\u043B\u043E\u0436\u043D\u044B\u0439", "[\u02C8d\u026Af.\u026A.k\u0259lt]", "Pronunciation can be difficult at first.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 difficulty; \u0430\u043D\u0442\u043E\u043D\u0438\u043C \u2014 easy.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "different", "\u0434\u0440\u0443\u0433\u043E\u0439, \u0440\u0430\u0437\u043D\u044B\u0439", "[\u02C8d\u026Af.\u0259r.\u0259nt]", "Try different game modes each week.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: different from.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "special", "\u043E\u0441\u043E\u0431\u0435\u043D\u043D\u044B\u0439", "[\u02C8spe\u0283.\u0259l]", "This tea shop has a special atmosphere.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 especially.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "popular", "\u043F\u043E\u043F\u0443\u043B\u044F\u0440\u043D\u044B\u0439", "[\u02C8p\u0252p.j\u028A.l\u0259r]", "Flashcards are popular among medical students.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: popular with.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "hungry", "\u0433\u043E\u043B\u043E\u0434\u043D\u044B\u0439", "[\u02C8h\u028C\u014B.\u0261ri]", "Let us grab lunch if you feel hungry.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 hunger.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "thirsty", "\u0438\u0441\u043F\u044B\u0442\u044B\u0432\u0430\u044E\u0449\u0438\u0439 \u0436\u0430\u0436\u0434\u0443", "[\u02C8\u03B8\u025C\u02D0.sti]", "Drink water whenever you feel thirsty.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 thirst.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "tired", "\u0443\u0441\u0442\u0430\u0432\u0448\u0438\u0439", "[\u02C8ta\u026A\u0259d]", "Take a short break if you are tired.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 tiring (\u0443\u0442\u043E\u043C\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "careful", "\u043E\u0441\u0442\u043E\u0440\u043E\u0436\u043D\u044B\u0439, \u0432\u043D\u0438\u043C\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[\u02C8ke\u0259.f\u0259l]", "Be careful with irregular verbs.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 careless.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "polite", "\u0432\u0435\u0436\u043B\u0438\u0432\u044B\u0439", "[p\u0259\u02C8la\u026At]", "Use polite forms when asking for help.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 impolite / rude.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "cheap", "\u0434\u0435\u0448\u0451\u0432\u044B\u0439", "[t\u0283i\u02D0p]", "The train is cheap if booked early.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 expensive.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "expensive", "\u0434\u043E\u0440\u043E\u0433\u043E\u0439", "[\u026Ak\u02C8spen.s\u026Av]", "Living near the center is expensive.", "\u0421\u0440\u0430\u0432\u043D. \u0441\u0442\u0435\u043F\u0435\u043D\u044C \u2014 more expensive.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "season", "\u0432\u0440\u0435\u043C\u044F \u0433\u043E\u0434\u0430, \u0441\u0435\u0437\u043E\u043D", "[\u02C8si\u02D0.z\u0259n]", "Autumn is my favorite season in Kyoto.", "Spring, summer, autumn, winter.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "month", "\u043C\u0435\u0441\u044F\u0446", "[m\u028Cn\u03B8]", "One month of daily practice builds confidence.", "\u041C\u043D. \u0447. \u2014 months.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "hour", "\u0447\u0430\u0441", "[a\u028A\u0259r]", "Half an hour of reading is enough.", "\u0411\u0443\u043A\u0432\u0430 h \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F (an hour).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "minute", "\u043C\u0438\u043D\u0443\u0442\u0430", "[\u02C8m\u026An.\u026At]", "Wait a minute, please.", "\u041A\u0430\u043A \u043F\u0440\u0438\u043B\u0430\u0433. \xAB\u043A\u0440\u043E\u0448\u0435\u0447\u043D\u044B\u0439\xBB \u2014 [ma\u026A\u02C8nju\u02D0t].", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "screen", "\u044D\u043A\u0440\u0430\u043D", "[skri\u02D0n]", "The layout looks clean on a small screen.", "\u0422\u0430\u043A\u0436\u0435 \u2014 \xAB\u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043D\u0430 \u044D\u043A\u0440\u0430\u043D\u0435\xBB.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A1", "phone", "\u0442\u0435\u043B\u0435\u0444\u043E\u043D", "[f\u0259\u028An]", "You can study on your phone during commute.", "\u0421\u043E\u043A\u0440\u0430\u0449\u0435\u043D\u0438\u0435 \u043E\u0442 telephone.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A1", "button", "\u043A\u043D\u043E\u043F\u043A\u0430", "[\u02C8b\u028Ct.\u0259n]", "Click the save button to keep the card.", "\u0422\u0430\u043A\u0436\u0435 \u043E\u0437\u043D\u0430\u0447\u0430\u0435\u0442 \xAB\u043F\u0443\u0433\u043E\u0432\u0438\u0446\u0430\xBB.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A1", "folder", "\u043F\u0430\u043F\u043A\u0430", "[\u02C8f\u0259\u028Al.d\u0259r]", "Place all notes inside one folder.", "\u0412 IT \u2014 \u043A\u0430\u0442\u0430\u043B\u043E\u0433 \u0444\u0430\u0439\u043B\u043E\u0432.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  // ================= A2: 100 слов повседневной и учебной речи =================
  // Обучение и развитие (20)
  ["en", "word", "A2", "accomplish", "\u0432\u044B\u043F\u043E\u043B\u043D\u044F\u0442\u044C, \u0434\u043E\u0441\u0442\u0438\u0433\u0430\u0442\u044C", "[\u0259\u02C8k\u028Cm.pl\u026A\u0283]", "We accomplished the sprint goals ahead of schedule.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 achieve.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "improve", "\u0443\u043B\u0443\u0447\u0448\u0430\u0442\u044C, \u0441\u043E\u0432\u0435\u0440\u0448\u0435\u043D\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C", "[\u026Am\u02C8pru\u02D0v]", "Daily repetition helps improve pronunciation.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 improvement.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "review", "\u043F\u043E\u0432\u0442\u043E\u0440\u044F\u0442\u044C; \u043E\u0431\u0437\u043E\u0440", "[r\u026A\u02C8vju\u02D0]", "Review old cards before adding new ones.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "compare", "\u0441\u0440\u0430\u0432\u043D\u0438\u0432\u0430\u0442\u044C", "[k\u0259m\u02C8pe\u0259r]", "Compare your notes with the textbook.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433\u0438: compare A with B / to B.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "describe", "\u043E\u043F\u0438\u0441\u044B\u0432\u0430\u0442\u044C", "[d\u026A\u02C8skra\u026Ab]", "Describe the picture in three sentences.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 description.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "prepare", "\u0433\u043E\u0442\u043E\u0432\u0438\u0442\u044C\u0441\u044F, \u043F\u043E\u0434\u0433\u043E\u0442\u0430\u0432\u043B\u0438\u0432\u0430\u0442\u044C", "[pr\u026A\u02C8pe\u0259r]", "Students prepare for exams using spaced repetition.", "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F: prepare for / to do.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "decide", "\u0440\u0435\u0448\u0430\u0442\u044C, \u043F\u0440\u0438\u043D\u0438\u043C\u0430\u0442\u044C \u0440\u0435\u0448\u0435\u043D\u0438\u0435", "[d\u026A\u02C8sa\u026Ad]", "She decided to study German next semester.", "\u041F\u043E\u0441\u043B\u0435 decide \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F to + V1.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "confident", "\u0443\u0432\u0435\u0440\u0435\u043D\u043D\u044B\u0439", "[\u02C8k\u0252n.f\u026A.d\u0259nt]", "He feels confident speaking during seminars.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: confident about / in.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "reliable", "\u043D\u0430\u0434\u0451\u0436\u043D\u044B\u0439", "[r\u026A\u02C8la\u026A.\u0259.b\u0259l]", "Use a reliable source when writing your thesis.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 unreliable; \u0441\u0443\u0449. \u2014 reliability.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "available", "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0439, \u0441\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0439", "[\u0259\u02C8ve\u026A.l\u0259.b\u0259l]", "The dictionary is available on any device.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 unavailable.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "purpose", "\u0446\u0435\u043B\u044C, \u043D\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435", "[\u02C8p\u025C\u02D0.p\u0259s]", "The purpose of this module is fast recall.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: on purpose (\u043D\u0430\u043C\u0435\u0440\u0435\u043D\u043D\u043E).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "result", "\u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442", "[r\u026A\u02C8z\u028Clt]", "Good results come from steady practice.", "\u0413\u043B\u0430\u0433\u043E\u043B: result in / result from.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "reason", "\u043F\u0440\u0438\u0447\u0438\u043D\u0430", "[\u02C8ri\u02D0.z\u0259n]", "Give a clear reason for your answer.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: reason for + N / why + clause.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "avoid", "\u0438\u0437\u0431\u0435\u0433\u0430\u0442\u044C", "[\u0259\u02C8v\u0254\u026Ad]", "Avoid memorizing words without context.", "\u041F\u043E\u0441\u043B\u0435 avoid \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 (-ing).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "prefer", "\u043F\u0440\u0435\u0434\u043F\u043E\u0447\u0438\u0442\u0430\u0442\u044C", "[pr\u026A\u02C8f\u025C\u02D0r]", "I prefer short flashcards over long lists.", "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F: prefer A to B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "suggest", "\u043F\u0440\u0435\u0434\u043B\u0430\u0433\u0430\u0442\u044C", "[s\u0259\u02C8d\u0292est]", "The tutor suggested reviewing past tenses.", "\u041F\u043E\u0441\u043B\u0435 suggest: -ing \u0438\u043B\u0438 that + S + V1.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "mention", "\u0443\u043F\u043E\u043C\u0438\u043D\u0430\u0442\u044C", "[\u02C8men.\u0283\u0259n]", "She mentioned a great podcast for listening.", "\u041F\u0435\u0440\u0435\u0445\u043E\u0434\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B (\u0431\u0435\u0437 about).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "exchange", "\u043E\u0431\u043C\u0435\u043D; \u043E\u0431\u043C\u0435\u043D\u0438\u0432\u0430\u0442\u044C\u0441\u044F", "[\u026Aks\u02C8t\u0283e\u026And\u0292]", "Students exchange study tips in group chats.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: in exchange for.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "patience", "\u0442\u0435\u0440\u043F\u0435\u043D\u0438\u0435", "[\u02C8pe\u026A.\u0283\u0259ns]", "Mastering grammar takes time and patience.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435; \u043F\u0440\u0438\u043B\u0430\u0433. \u2014 patient.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "environment", "\u0441\u0440\u0435\u0434\u0430, \u043E\u043A\u0440\u0443\u0436\u0435\u043D\u0438\u0435", "[\u026An\u02C8va\u026A.r\u0259n.m\u0259nt]", "Docker keeps the runtime environment identical.", "\u0414\u043B\u044F \u044D\u043A\u043E\u043B\u043E\u0433\u0438\u0438 \u0438 IT-\u043E\u043A\u0440\u0443\u0436\u0435\u043D\u0438\u044F.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  // Работа, цели и организация (20)
  ["en", "word", "A2", "advice", "\u0441\u043E\u0432\u0435\u0442", "[\u0259d\u02C8va\u026As]", "Take her advice about short study blocks.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435! \u041E\u0434\u0438\u043D \u0441\u043E\u0432\u0435\u0442 \u2014 a piece of advice.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "ability", "\u0441\u043F\u043E\u0441\u043E\u0431\u043D\u043E\u0441\u0442\u044C, \u0443\u043C\u0435\u043D\u0438\u0435", "[\u0259\u02C8b\u026Al.\u0259.ti]", "Reading builds the ability to guess meaning.", "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F: ability to + V1.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "arrange", "\u043E\u0440\u0433\u0430\u043D\u0438\u0437\u043E\u0432\u044B\u0432\u0430\u0442\u044C, \u0434\u043E\u0433\u043E\u0432\u0430\u0440\u0438\u0432\u0430\u0442\u044C\u0441\u044F", "[\u0259\u02C8re\u026And\u0292]", "Let us arrange a meeting tomorrow afternoon.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 arrangement.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "attend", "\u043F\u043E\u0441\u0435\u0449\u0430\u0442\u044C (\u0437\u0430\u043D\u044F\u0442\u0438\u0435/\u0432\u0441\u0442\u0440\u0435\u0447\u0443)", "[\u0259\u02C8tend]", "All students must attend the final seminar.", "\u0411\u0435\u0437 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 (attend a lecture).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "belong", "\u043F\u0440\u0438\u043D\u0430\u0434\u043B\u0435\u0436\u0430\u0442\u044C", "[b\u026A\u02C8l\u0252\u014B]", "Does this notebook belong to you?", "\u0412\u0441\u0435\u0433\u0434\u0430 \u0441 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u043E\u043C to.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "cancel", "\u043E\u0442\u043C\u0435\u043D\u044F\u0442\u044C", "[\u02C8k\xE6n.s\u0259l]", "We had to cancel the flight due to fog.", "\u0411\u0440\u0438\u0442.: cancelled; \u0430\u043C\u0435\u0440.: canceled.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "choice", "\u0432\u044B\u0431\u043E\u0440", "[t\u0283\u0254\u026As]", "Multiple choice tests train quick recognition.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 choose; make a choice.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "clear", "\u044F\u0441\u043D\u044B\u0439, \u043F\u043E\u043D\u044F\u0442\u043D\u044B\u0439", "[kl\u026A\u0259r]", "Her explanation was short and clear.", "\u0422\u0430\u043A\u0436\u0435 \u0433\u043B\u0430\u0433\u043E\u043B \xAB\u043E\u0447\u0438\u0449\u0430\u0442\u044C\xBB.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "collect", "\u0441\u043E\u0431\u0438\u0440\u0430\u0442\u044C, \u043A\u043E\u043B\u043B\u0435\u043A\u0446\u0438\u043E\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[k\u0259\u02C8lekt]", "Collect useful phrases while watching films.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 collection.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "common", "\u043E\u0431\u044B\u0447\u043D\u044B\u0439, \u0440\u0430\u0441\u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0439", "[\u02C8k\u0252m.\u0259n]", "This mistake is common among beginners.", "Have something in common \u2014 \u0438\u043C\u0435\u0442\u044C \u043E\u0431\u0449\u0435\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "connect", "\u0441\u043E\u0435\u0434\u0438\u043D\u044F\u0442\u044C, \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0430\u0442\u044C", "[k\u0259\u02C8nekt]", "Connect the server to the local database.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: connect A to/with B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "contact", "\u043A\u043E\u043D\u0442\u0430\u043A\u0442; \u0441\u0432\u044F\u0437\u044B\u0432\u0430\u0442\u044C\u0441\u044F", "[\u02C8k\u0252n.t\xE6kt]", "Contact the curator if a card has a typo.", "\u0413\u043B\u0430\u0433\u043E\u043B \u0431\u0435\u0437 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 (contact someone).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "create", "\u0441\u043E\u0437\u0434\u0430\u0432\u0430\u0442\u044C", "[kri\u02C8e\u026At]", "Users can create custom grammar cards.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 creation.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "customer", "\u043A\u043B\u0438\u0435\u043D\u0442, \u043F\u043E\u043A\u0443\u043F\u0430\u0442\u0435\u043B\u044C", "[\u02C8k\u028Cs.t\u0259.m\u0259r]", "Good support keeps every customer happy.", "\u0412 \u0441\u0444\u0435\u0440\u0435 \u0443\u0441\u043B\u0443\u0433 \u2014 client.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "daily", "\u0435\u0436\u0435\u0434\u043D\u0435\u0432\u043D\u044B\u0439; \u0435\u0436\u0435\u0434\u043D\u0435\u0432\u043D\u043E", "[\u02C8de\u026A.li]", "Set a realistic daily goal in your profile.", "\u0418 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435, \u0438 \u043D\u0430\u0440\u0435\u0447\u0438\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "detail", "\u0434\u0435\u0442\u0430\u043B\u044C, \u043F\u043E\u0434\u0440\u043E\u0431\u043D\u043E\u0441\u0442\u044C", "[\u02C8di\u02D0.te\u026Al]", "Explain the solution in detail.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: in detail (\u043F\u043E\u0434\u0440\u043E\u0431\u043D\u043E).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "discuss", "\u043E\u0431\u0441\u0443\u0436\u0434\u0430\u0442\u044C", "[d\u026A\u02C8sk\u028Cs]", "We will discuss the test results tonight.", "\u0411\u0435\u0437 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 about (discuss something).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "earn", "\u0437\u0430\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u0442\u044C", "[\u025C\u02D0n]", "Earn extra XP by keeping your combo alive.", "\u0422\u0430\u043A\u0436\u0435 \u2014 \xAB\u0437\u0430\u0441\u043B\u0443\u0436\u0438\u0442\u044C\xBB (earn respect).", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "experience", "\u043E\u043F\u044B\u0442; \u0438\u0441\u043F\u044B\u0442\u044B\u0432\u0430\u0442\u044C", "[\u026Ak\u02C8sp\u026A\u0259.ri.\u0259ns]", "Hands-on experience matters for engineers.", "\u041A\u0430\u043A \xAB\u043E\u043F\u044B\u0442\xBB \u2014 \u043D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435; \xAB\u0441\u043B\u0443\u0447\u0430\u0439\xBB \u2014 \u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "goal", "\u0446\u0435\u043B\u044C", "[\u0261\u0259\u028Al]", "My goal is to master five hundred words.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: reach/achieve a goal.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  // Повседневные действия и коммуникация (20)
  ["en", "word", "A2", "guess", "\u0434\u043E\u0433\u0430\u0434\u044B\u0432\u0430\u0442\u044C\u0441\u044F, \u0443\u0433\u0430\u0434\u044B\u0432\u0430\u0442\u044C", "[\u0261es]", "Try to guess the meaning from context first.", "\u0420\u0430\u0437\u0433\u043E\u0432\u043E\u0440\u043D\u043E\u0435: Guess what!", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "happen", "\u043F\u0440\u043E\u0438\u0441\u0445\u043E\u0434\u0438\u0442\u044C, \u0441\u043B\u0443\u0447\u0430\u0442\u044C\u0441\u044F", "[\u02C8h\xE6p.\u0259n]", "What happened after the server restarted?", "\u041D\u0435\u043F\u0435\u0440\u0435\u0445\u043E\u0434\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B (\u043D\u0435 \u0431\u044B\u0432\u0430\u0435\u0442 \u0432 \u043F\u0430\u0441\u0441\u0438\u0432\u0435).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "health", "\u0437\u0434\u043E\u0440\u043E\u0432\u044C\u0435", "[hel\u03B8]", "Regular sleep supports memory and health.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 healthy.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "include", "\u0432\u043A\u043B\u044E\u0447\u0430\u0442\u044C (\u0432 \u0441\u0435\u0431\u044F)", "[\u026An\u02C8klu\u02D0d]", "The catalog includes eighty B1 words.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433 including \u2014 \xAB\u0432\u043A\u043B\u044E\u0447\u0430\u044F\xBB.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "increase", "\u0443\u0432\u0435\u043B\u0438\u0447\u0438\u0432\u0430\u0442\u044C(\u0441\u044F); \u0440\u043E\u0441\u0442", "[\u026An\u02C8kri\u02D0s]", "Correct answers increase the review interval.", "\u041A\u0430\u043A \u0441\u0443\u0449. \u0443\u0434\u0430\u0440\u0435\u043D\u0438\u0435 \u043D\u0430 \u043F\u0435\u0440\u0432\u044B\u0439 \u0441\u043B\u043E\u0433 [\u02C8\u026An.kri\u02D0s].", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "instead", "\u0432\u043C\u0435\u0441\u0442\u043E (\u044D\u0442\u043E\u0433\u043E)", "[\u026An\u02C8sted]", "Review flashcards instead of scrolling feeds.", "\u0421 \u0434\u043E\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u0435\u043C \u2014 instead of + N / -ing.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "journey", "\u043F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u0435, \u0434\u043E\u043B\u0433\u0438\u0439 \u043F\u0443\u0442\u044C", "[\u02C8d\u0292\u025C\u02D0.ni]", "Learning a language is a long journey.", "\u0414\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u0435\u0435, \u0447\u0435\u043C trip.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "knowledge", "\u0437\u043D\u0430\u043D\u0438\u0435, \u0437\u043D\u0430\u043D\u0438\u044F", "[\u02C8n\u0252l.\u026Ad\u0292]", "Solid grammar knowledge speeds up reading.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "lend", "\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C (\u0434\u0430\u0442\u044C \u0432\u0437\u0430\u0439\u043C\u044B)", "[lend]", "Could you lend me your charger?", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B: lend \u2013 lent \u2013 lent.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "manage", "\u0443\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C; \u0441\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C\u0441\u044F", "[\u02C8m\xE6n.\u026Ad\u0292]", "I managed to finish the quiz in time.", "Manage to + V1 \u2014 \xAB\u0443\u0434\u0430\u0442\u044C\u0441\u044F \u0441\u0434\u0435\u043B\u0430\u0442\u044C\xBB.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "meaning", "\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435, \u0441\u043C\u044B\u0441\u043B", "[\u02C8mi\u02D0.n\u026A\u014B]", "Context reveals the exact meaning of a verb.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 mean.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "memory", "\u043F\u0430\u043C\u044F\u0442\u044C; \u0432\u043E\u0441\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435", "[\u02C8mem.\u0259r.i]", "Spaced repetition strengthens long-term memory.", "\u041C\u043D. \u0447. \u2014 memories.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "notice", "\u0437\u0430\u043C\u0435\u0447\u0430\u0442\u044C; \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0435", "[\u02C8n\u0259\u028A.t\u026As]", "Did you notice the silent letter here?", "\u0422\u0430\u043A\u0436\u0435 \u2014 \xAB\u043E\u0431\u044A\u044F\u0432\u043B\u0435\u043D\u0438\u0435\xBB.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "offer", "\u043F\u0440\u0435\u0434\u043B\u0430\u0433\u0430\u0442\u044C; \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435", "[\u02C8\u0252f.\u0259r]", "The app offers five practice modes.", "Offer to do something / offer someone something.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "opinion", "\u043C\u043D\u0435\u043D\u0438\u0435", "[\u0259\u02C8p\u026An.j\u0259n]", "In my opinion, active recall works best.", "\u0412\u044B\u0440\u0430\u0436\u0435\u043D\u0438\u0435: in my opinion.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "organize", "\u043E\u0440\u0433\u0430\u043D\u0438\u0437\u043E\u0432\u044B\u0432\u0430\u0442\u044C", "[\u02C8\u0254\u02D0.\u0261\u0259n.a\u026Az]", "Organize cards by level and topic.", "\u0411\u0440\u0438\u0442.: organise; \u0441\u0443\u0449. \u2014 organization.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "promise", "\u043E\u0431\u0435\u0449\u0430\u0442\u044C; \u043E\u0431\u0435\u0449\u0430\u043D\u0438\u0435", "[\u02C8pr\u0252m.\u026As]", "Promise yourself to review five cards daily.", "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F: promise to + V1.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "protect", "\u0437\u0430\u0449\u0438\u0449\u0430\u0442\u044C", "[pr\u0259\u02C8tekt]", "Validation rules protect the database.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: protect from / against.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "provide", "\u043F\u0440\u0435\u0434\u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C, \u043E\u0431\u0435\u0441\u043F\u0435\u0447\u0438\u0432\u0430\u0442\u044C", "[pr\u0259\u02C8va\u026Ad]", "Each card provides an example sentence.", "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F: provide someone with something.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "quickly", "\u0431\u044B\u0441\u0442\u0440\u043E", "[\u02C8kw\u026Ak.li]", "Your speed improves quickly with repetition.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u043E\u0442 quick.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  // Природа, культура и характеристики (20)
  ["en", "word", "A2", "calm", "\u0441\u043F\u043E\u043A\u043E\u0439\u043D\u044B\u0439; \u0443\u0441\u043F\u043E\u043A\u0430\u0438\u0432\u0430\u0442\u044C", "[k\u0251\u02D0m]", "The morning garden feels wonderfully calm.", "\u0411\u0443\u043A\u0432\u0430 l \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "century", "\u0432\u0435\u043A, \u0441\u0442\u043E\u043B\u0435\u0442\u0438\u0435", "[\u02C8sen.t\u0283\u0259r.i]", "This wooden shrine is over a century old.", "\u041C\u043D. \u0447. \u2014 centuries.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "culture", "\u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430", "[\u02C8k\u028Cl.t\u0283\u0259r]", "Language opens a window into local culture.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 cultural.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "degree", "\u0433\u0440\u0430\u0434\u0443\u0441; \u0441\u0442\u0435\u043F\u0435\u043D\u044C, \u0434\u0438\u043F\u043B\u043E\u043C", "[d\u026A\u02C8\u0261ri\u02D0]", "He is completing a software engineering degree.", "Also: to some degree (\u0432 \u043D\u0435\u043A\u043E\u0442\u043E\u0440\u043E\u0439 \u0441\u0442\u0435\u043F\u0435\u043D\u0438).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "direction", "\u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435", "[d\u026A\u02C8rek.\u0283\u0259n]", "Follow the signs in the east direction.", "Ask for directions \u2014 \u0441\u043F\u0440\u043E\u0441\u0438\u0442\u044C \u0434\u043E\u0440\u043E\u0433\u0443.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "effort", "\u0443\u0441\u0438\u043B\u0438\u0435, \u0441\u0442\u0430\u0440\u0430\u043D\u0438\u0435", "[\u02C8ef.\u0259t]", "Small daily effort leads to steady progress.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: make an effort.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "empty", "\u043F\u0443\u0441\u0442\u043E\u0439; \u043E\u043F\u0443\u0441\u0442\u043E\u0448\u0430\u0442\u044C", "[\u02C8emp.ti]", "The room is empty before anyone joins.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 full.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "energy", "\u044D\u043D\u0435\u0440\u0433\u0438\u044F", "[\u02C8en.\u0259.d\u0292i]", "Short sprints keep your energy high.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "flight", "\u043F\u043E\u043B\u0451\u0442, \u0430\u0432\u0438\u0430\u0440\u0435\u0439\u0441", "[fla\u026At]", "Our morning flight arrived on time.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 fly.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "foreign", "\u0438\u043D\u043E\u0441\u0442\u0440\u0430\u043D\u043D\u044B\u0439", "[\u02C8f\u0252r.\u026An]", "Studying a foreign language boosts focus.", "\u0411\u0443\u043A\u0432\u0430 g \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "gentle", "\u043C\u044F\u0433\u043A\u0438\u0439, \u0431\u0435\u0440\u0435\u0436\u043D\u044B\u0439", "[\u02C8d\u0292en.t\u0259l]", "Choose a gentle palette for long reading.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 gently.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "island", "\u043E\u0441\u0442\u0440\u043E\u0432", "[\u02C8a\u026A.l\u0259nd]", "Kyushu is a scenic Japanese island.", "\u0411\u0443\u043A\u0432\u0430 s \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "local", "\u043C\u0435\u0441\u0442\u043D\u044B\u0439", "[\u02C8l\u0259\u028A.k\u0259l]", "We tried tea at a local shop.", "\u041B\u043E\u043A\u0430\u043B\u044C\u043D\u043E \u0432 IT \u2014 local storage/server.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "modern", "\u0441\u043E\u0432\u0440\u0435\u043C\u0435\u043D\u043D\u044B\u0439", "[\u02C8m\u0252d.\u0259n]", "Modern apps sync state asynchronously.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 ancient / traditional.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "nature", "\u043F\u0440\u0438\u0440\u043E\u0434\u0430; \u0445\u0430\u0440\u0430\u043A\u0442\u0435\u0440", "[\u02C8ne\u026A.t\u0283\u0259r]", "Walking in nature clears the mind.", "\u0411\u0435\u0437 \u0430\u0440\u0442\u0438\u043A\u043B\u044F \u0432 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0438 \xAB\u043F\u0440\u0438\u0440\u043E\u0434\u0430\xBB.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "noisy", "\u0448\u0443\u043C\u043D\u044B\u0439", "[\u02C8n\u0254\u026A.zi]", "The cafe was too noisy for studying.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 noise; \u0430\u043D\u0442\u043E\u043D\u0438\u043C \u2014 quiet.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "ordinary", "\u043E\u0431\u044B\u0447\u043D\u044B\u0439, \u0437\u0430\u0443\u0440\u044F\u0434\u043D\u044B\u0439", "[\u02C8\u0254\u02D0.d\u0259n.\u0259r.i]", "Turn an ordinary habit into steady growth.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 extraordinary.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "peaceful", "\u043C\u0438\u0440\u043D\u044B\u0439, \u0443\u043C\u0438\u0440\u043E\u0442\u0432\u043E\u0440\u0451\u043D\u043D\u044B\u0439", "[\u02C8pi\u02D0s.f\u0259l]", "Soft paper tones feel peaceful to read.", "\u041E\u0442 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0433\u043E peace.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "possible", "\u0432\u043E\u0437\u043C\u043E\u0436\u043D\u044B\u0439", "[\u02C8p\u0252s.\u0259.b\u0259l]", "Review mistakes as soon as possible.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 impossible.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "pleasant", "\u043F\u0440\u0438\u044F\u0442\u043D\u044B\u0439", "[\u02C8plez.\u0259nt]", "We had a pleasant conversation in English.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 unpleasant.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  // IT, взаимодействие и описание ситуаций (20)
  ["en", "word", "A2", "search", "\u043F\u043E\u0438\u0441\u043A; \u0438\u0441\u043A\u0430\u0442\u044C", "[s\u025C\u02D0t\u0283]", "Use the search box to find any word.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: search for something.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "select", "\u0432\u044B\u0431\u0438\u0440\u0430\u0442\u044C (\u0438\u0437 \u0441\u043F\u0438\u0441\u043A\u0430)", "[s\u026A\u02C8lekt]", "Select your current CEFR level above.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u0435\u0435, \u0447\u0435\u043C choose.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "setting", "\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430; \u043E\u0431\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0430", "[\u02C8set.\u026A\u014B]", "Update the daily goal in your setting panel.", "\u0412 UI \u0447\u0430\u0441\u0442\u043E \u043C\u043D. \u0447. \u2014 settings.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "similar", "\u043F\u043E\u0445\u043E\u0436\u0438\u0439", "[\u02C8s\u026Am.\u026A.l\u0259r]", "These two verbs look similar but differ.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: similar to.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "solution", "\u0440\u0435\u0448\u0435\u043D\u0438\u0435 (\u0437\u0430\u0434\u0430\u0447\u0438)", "[s\u0259\u02C8lu\u02D0.\u0283\u0259n]", "Find a simple solution before optimizing.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: solution to a problem.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "success", "\u0443\u0441\u043F\u0435\u0445", "[s\u0259k\u02C8ses]", "Consistency is the key to success.", "\u0413\u043B\u0430\u0433\u043E\u043B \u2014 succeed; \u043F\u0440\u0438\u043B\u0430\u0433. \u2014 successful.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "support", "\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0430; \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0442\u044C", "[s\u0259\u02C8p\u0254\u02D0t]", "The app supports speech synthesis locally.", "\u0418\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0438\u043B\u0438 \u043D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "task", "\u0437\u0430\u0434\u0430\u0447\u0430, \u0437\u0430\u0434\u0430\u043D\u0438\u0435", "[t\u0251\u02D0sk]", "Break a large task into smaller steps.", "\u0421\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435: complete a task.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "topic", "\u0442\u0435\u043C\u0430", "[\u02C8t\u0252p.\u026Ak]", "Pick one topic for your evening sprint.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 subject / theme.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "translate", "\u043F\u0435\u0440\u0435\u0432\u043E\u0434\u0438\u0442\u044C (\u044F\u0437\u044B\u043A)", "[tr\xE6ns\u02C8le\u026At]", "Try not to translate every word mentally.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 translation.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "update", "\u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435; \u043E\u0431\u043D\u043E\u0432\u043B\u044F\u0442\u044C", "[\u028Cp\u02C8de\u026At]", "Update the card when you learn a new meaning.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 [\u02C8\u028Cp.de\u026At].", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "usually", "\u043E\u0431\u044B\u0447\u043D\u043E", "[\u02C8ju\u02D0.\u0292u.\u0259.li]", "I usually practice right after breakfast.", "\u0421\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u043F\u0435\u0440\u0435\u0434 \u0441\u043C\u044B\u0441\u043B\u043E\u0432\u044B\u043C \u0433\u043B\u0430\u0433\u043E\u043B\u043E\u043C, \u043D\u043E \u043F\u043E\u0441\u043B\u0435 be.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "value", "\u0446\u0435\u043D\u043D\u043E\u0441\u0442\u044C, \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435", "[\u02C8v\xE6l.ju\u02D0]", "Each field checks the entered value.", "\u0412 \u043F\u0440\u043E\u0433\u0440\u0430\u043C\u043C\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0438 \u2014 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0439.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "voice", "\u0433\u043E\u043B\u043E\u0441", "[v\u0254\u026As]", "The browser voice reads words aloud.", "\u041E\u0442\u043B\u0438\u0447\u0430\u0442\u044C \u043E\u0442 sound (\u043B\u044E\u0431\u043E\u0439 \u0437\u0432\u0443\u043A).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "whole", "\u0446\u0435\u043B\u044B\u0439, \u0432\u0435\u0441\u044C", "[h\u0259\u028Al]", "She reviewed the whole deck in ten minutes.", "\u041F\u0435\u0440\u0435\u0434 whole \u0447\u0430\u0441\u0442\u043E \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0430\u0440\u0442\u0438\u043A\u043B\u044C the.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "wrong", "\u043D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439, \u043E\u0448\u0438\u0431\u043E\u0447\u043D\u044B\u0439", "[r\u0252\u014B]", "A wrong answer resets the card interval.", "\u0411\u0443\u043A\u0432\u0430 w \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F; \u0430\u043D\u0442\u043E\u043D\u0438\u043C \u2014 right.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "recent", "\u043D\u0435\u0434\u0430\u0432\u043D\u0438\u0439", "[\u02C8ri\u02D0.s\u0259nt]", "Check your recent sessions in the dashboard.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 recently (\u043C\u0430\u0440\u043A\u0435\u0440 Present Perfect).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "save", "\u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0442\u044C, \u0431\u0435\u0440\u0435\u0447\u044C", "[se\u026Av]", "Save unfamiliar words while reading articles.", "\u0412 IT \u2014 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0444\u0430\u0439\u043B \u0438\u043B\u0438 \u0437\u0430\u043F\u0438\u0441\u044C.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "repeat", "\u043F\u043E\u0432\u0442\u043E\u0440\u044F\u0442\u044C", "[r\u026A\u02C8pi\u02D0t]", "Repeat the phrase aloud three times.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 repetition.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "correct", "\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439; \u0438\u0441\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C", "[k\u0259\u02C8rekt]", "Correct the typo before submitting.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 incorrect.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"]
];

// server/dal/catalog/enWordsA1Extra.ts
var EN_WORDS_A1_EXTRA = [
  // Люди, семья и части тела (30)
  ["en", "word", "A1", "person", "\u0447\u0435\u043B\u043E\u0432\u0435\u043A", "[\u02C8p\u025C\u02D0.s\u0259n]", "Every person learns at a different pace.", "\u041C\u043D. \u0447. \u2014 people.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "child", "\u0440\u0435\u0431\u0451\u043D\u043E\u043A", "[t\u0283a\u026Ald]", "The child reads a short story every night.", "\u041C\u043D. \u0447. \u2014 children.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "parent", "\u0440\u043E\u0434\u0438\u0442\u0435\u043B\u044C", "[\u02C8pe\u0259.r\u0259nt]", "Ask a parent to sign the school form.", "\u0427\u0430\u0441\u0442\u043E \u0432\u043E \u043C\u043D. \u0447. \u2014 parents.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "mother", "\u043C\u0430\u0442\u044C, \u043C\u0430\u043C\u0430", "[\u02C8m\u028C\xF0.\u0259r]", "My mother bakes fresh bread on Sundays.", "\u0420\u0430\u0437\u0433. \u2014 mom / mum.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "father", "\u043E\u0442\u0435\u0446, \u043F\u0430\u043F\u0430", "[\u02C8f\u0251\u02D0.\xF0\u0259r]", "His father works near the train station.", "\u0420\u0430\u0437\u0433. \u2014 dad.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "brother", "\u0431\u0440\u0430\u0442", "[\u02C8br\u028C\xF0.\u0259r]", "My older brother studies engineering.", "\u0421\u0442\u0435\u043F\u0435\u043D\u0438 \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044F \u0441 older/younger.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "sister", "\u0441\u0435\u0441\u0442\u0440\u0430", "[\u02C8s\u026As.t\u0259r]", "Her sister lives in another city.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "husband", "\u043C\u0443\u0436", "[\u02C8h\u028Cz.b\u0259nd]", "Her husband cooks dinner on Fridays.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "wife", "\u0436\u0435\u043D\u0430", "[wa\u026Af]", "His wife teaches history at college.", "\u041C\u043D. \u0447. \u2014 wives.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "woman", "\u0436\u0435\u043D\u0449\u0438\u043D\u0430", "[\u02C8w\u028Am.\u0259n]", "A kind woman showed us the museum entrance.", "\u041C\u043D. \u0447. \u2014 women [\u02C8w\u026Am.\u026An].", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "man", "\u043C\u0443\u0436\u0447\u0438\u043D\u0430", "[m\xE6n]", "The man at the desk speaks English well.", "\u041C\u043D. \u0447. \u2014 men.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "baby", "\u043C\u043B\u0430\u0434\u0435\u043D\u0435\u0446", "[\u02C8be\u026A.bi]", "The baby is sleeping in the quiet room.", "\u041C\u043D. \u0447. \u2014 babies.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "doctor", "\u0432\u0440\u0430\u0447, \u0434\u043E\u043A\u0442\u043E\u0440", "[\u02C8d\u0252k.t\u0259r]", "Visit a doctor if you feel sick.", "\u0421\u043E\u043A\u0440\u0430\u0449\u0435\u043D\u0438\u0435 \u2014 Dr.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "driver", "\u0432\u043E\u0434\u0438\u0442\u0435\u043B\u044C", "[\u02C8dra\u026A.v\u0259r]", "The bus driver waited for two passengers.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 drive.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "worker", "\u0440\u0430\u0431\u043E\u0442\u043D\u0438\u043A", "[\u02C8w\u025C\u02D0.k\u0259r]", "Every worker needs a short break.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 work.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A1", "name", "\u0438\u043C\u044F, \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435", "[ne\u026Am]", "Please write your full name here.", "What is your name?", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "body", "\u0442\u0435\u043B\u043E", "[\u02C8b\u0252d.i]", "Water keeps your body healthy.", "\u041C\u043D. \u0447. \u2014 bodies.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "head", "\u0433\u043E\u043B\u043E\u0432\u0430", "[hed]", "He nodded his head to say yes.", "\u0422\u0430\u043A\u0436\u0435 \u2014 \u0440\u0443\u043A\u043E\u0432\u043E\u0434\u0438\u0442\u0435\u043B\u044C.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "face", "\u043B\u0438\u0446\u043E", "[fe\u026As]", "Wash your face with cold water.", "\u0413\u043B\u0430\u0433\u043E\u043B \u2014 \u0441\u0442\u0430\u043B\u043A\u0438\u0432\u0430\u0442\u044C\u0441\u044F (\u0441).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "eye", "\u0433\u043B\u0430\u0437", "[a\u026A]", "Rest your eyes after reading a screen.", "\u041E\u0431\u044B\u0447\u043D\u043E \u0432\u043E \u043C\u043D. \u0447. \u2014 eyes.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "ear", "\u0443\u0445\u043E", "[\u026A\u0259r]", "Listen carefully with both ears.", "\u041C\u043D. \u0447. \u2014 ears.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "hand", "\u043A\u0438\u0441\u0442\u044C \u0440\u0443\u043A\u0438", "[h\xE6nd]", "Raise your hand before you speak.", "Give a hand \u2014 \u043F\u043E\u043C\u043E\u0447\u044C.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "arm", "\u0440\u0443\u043A\u0430 (\u043E\u0442 \u043F\u043B\u0435\u0447\u0430)", "[\u0251\u02D0m]", "She carried two books under her arm.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 hand (\u043A\u0438\u0441\u0442\u044C).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "leg", "\u043D\u043E\u0433\u0430", "[le\u0261]", "My legs feel tired after the long walk.", "\u041E\u0442 \u0431\u0435\u0434\u0440\u0430 \u0434\u043E \u0441\u0442\u043E\u043F\u044B.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "foot", "\u0441\u0442\u043E\u043F\u0430, \u0441\u0442\u0443\u043F\u043D\u044F", "[f\u028At]", "On foot means walking without a bus.", "\u041C\u043D. \u0447. \u2014 feet!", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "heart", "\u0441\u0435\u0440\u0434\u0446\u0435", "[h\u0251\u02D0t]", "Learn this short poem by heart.", "Learn by heart \u2014 \u0432\u044B\u0443\u0447\u0438\u0442\u044C \u043D\u0430\u0438\u0437\u0443\u0441\u0442\u044C.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "hair", "\u0432\u043E\u043B\u043E\u0441\u044B", "[he\u0259r]", "Her dark hair is very short.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435!", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "mouth", "\u0440\u043E\u0442", "[ma\u028A\u03B8]", "Open your mouth and say the sound clearly.", "\u0417\u0432\u0443\u043A [\u03B8] \u043D\u0430 \u043A\u043E\u043D\u0446\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "nose", "\u043D\u043E\u0441", "[n\u0259\u028Az]", "The dog has a cold wet nose.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "back", "\u0441\u043F\u0438\u043D\u0430; \u043D\u0430\u0437\u0430\u0434", "[b\xE6k]", "Come back before seven o\u2019clock.", "\u0421\u0443\u0449., \u043D\u0430\u0440\u0435\u0447\u0438\u0435 \u0438 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  // Дом, вещи и одежда (35)
  ["en", "word", "A1", "house", "\u0434\u043E\u043C (\u0437\u0434\u0430\u043D\u0438\u0435)", "[ha\u028As]", "Their wooden house has a sunny garden.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 home (\u043E\u0447\u0430\u0433).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "home", "\u0434\u043E\u043C (\u0440\u043E\u0434\u043D\u043E\u0439)", "[h\u0259\u028Am]", "I go home right after my last lecture.", "\u0411\u0435\u0437 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 to: go home.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "room", "\u043A\u043E\u043C\u043D\u0430\u0442\u0430; \u043C\u0435\u0441\u0442\u043E", "[ru\u02D0m]", "This bright room has two large windows.", "\u0422\u0430\u043A\u0436\u0435 \u043D\u0435\u0438\u0441\u0447\u0438\u0441\u043B. \xAB\u0441\u0432\u043E\u0431\u043E\u0434\u043D\u043E\u0435 \u043C\u0435\u0441\u0442\u043E\xBB.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "bedroom", "\u0441\u043F\u0430\u043B\u044C\u043D\u044F", "[\u02C8bed.ru\u02D0m]", "Put the chair beside the bedroom door.", "\u0421\u043B\u043E\u0436\u043D\u043E\u0435 \u0441\u043B\u043E\u0432\u043E: bed + room.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "bathroom", "\u0432\u0430\u043D\u043D\u0430\u044F, \u0442\u0443\u0430\u043B\u0435\u0442", "[\u02C8b\u0251\u02D0\u03B8.ru\u02D0m]", "Where is the bathroom on this floor?", "\u0421\u043B\u043E\u0436\u043D\u043E\u0435 \u0441\u043B\u043E\u0432\u043E: bath + room.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "door", "\u0434\u0432\u0435\u0440\u044C", "[d\u0254\u02D0r]", "Please close the front door softly.", "Open/close the door.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "floor", "\u043F\u043E\u043B; \u044D\u0442\u0430\u0436", "[fl\u0254\u02D0r]", "Our classroom is on the second floor.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: on the floor.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "wall", "\u0441\u0442\u0435\u043D\u0430", "[w\u0254\u02D0l]", "A world map hangs on the wall.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "table", "\u0441\u0442\u043E\u043B", "[\u02C8te\u026A.b\u0259l]", "Put the fresh apples on the table.", "Also: table of contents.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "chair", "\u0441\u0442\u0443\u043B", "[t\u0283e\u0259r]", "Pull up a chair and join our study group.", "Take a chair / seat.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "bed", "\u043A\u0440\u043E\u0432\u0430\u0442\u044C", "[bed]", "Go to bed early before your morning exam.", "Go to bed \u2014 \u0431\u0435\u0437 \u0430\u0440\u0442\u0438\u043A\u043B\u044F.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "desk", "\u043F\u0438\u0441\u044C\u043C\u0435\u043D\u043D\u044B\u0439 \u0441\u0442\u043E\u043B", "[desk]", "Keep your notebook on your study desk.", "\u041E\u0442\u043B\u0438\u0447\u0430\u0435\u0442\u0441\u044F \u043E\u0442 \u043E\u0431\u0435\u0434\u0435\u043D\u043D\u043E\u0433\u043E table.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "lamp", "\u043B\u0430\u043C\u043F\u0430, \u0441\u0432\u0435\u0442\u0438\u043B\u044C\u043D\u0438\u043A", "[l\xE6mp]", "Turn on the desk lamp when it gets dark.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "clock", "\u043D\u0430\u0441\u0442\u0435\u043D\u043D\u044B\u0435 \u0447\u0430\u0441\u044B", "[kl\u0252k]", "The wall clock shows half past nine.", "\u041D\u0430\u0440\u0443\u0447\u043D\u044B\u0435 \u0447\u0430\u0441\u044B \u2014 watch.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "watch", "\u043D\u0430\u0440\u0443\u0447\u043D\u044B\u0435 \u0447\u0430\u0441\u044B; \u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C", "[w\u0252t\u0283]", "Watch the film with English subtitles.", "\u041C\u043D. \u0447. \u2014 watches.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "key", "\u043A\u043B\u044E\u0447", "[ki\u02D0]", "Do not forget your apartment key.", "\u0422\u0430\u043A\u0436\u0435 \xAB\u043A\u043B\u0430\u0432\u0438\u0448\u0430\xBB \u0438 \xAB\u043A\u043B\u044E\u0447\u0435\u0432\u043E\u0439\xBB.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "bag", "\u0441\u0443\u043C\u043A\u0430, \u043F\u0430\u043A\u0435\u0442", "[b\xE6\u0261]", "Carry your books in a light cloth bag.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "box", "\u043A\u043E\u0440\u043E\u0431\u043A\u0430", "[b\u0252ks]", "Old notes are inside that blue box.", "\u041C\u043D. \u0447. \u2014 boxes.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "glass", "\u0441\u0442\u0430\u043A\u0430\u043D; \u0441\u0442\u0435\u043A\u043B\u043E", "[\u0261l\u0251\u02D0s]", "Drink a glass of water every morning.", "\u041E\u0447\u043A\u0438 \u2014 glasses (\u043C\u043D. \u0447.).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "cup", "\u0447\u0430\u0448\u043A\u0430", "[k\u028Cp]", "She made a warm cup of green tea.", "A cup of tea / coffee.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "plate", "\u0442\u0430\u0440\u0435\u043B\u043A\u0430", "[ple\u026At]", "Pass me a clean plate, please.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "spoon", "\u043B\u043E\u0436\u043A\u0430", "[spu\u02D0n]", "Stir the soup with a wooden spoon.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "knife", "\u043D\u043E\u0436", "[na\u026Af]", "Be careful with that sharp kitchen knife.", "\u041C\u043D. \u0447. \u2014 knives.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "fork", "\u0432\u0438\u043B\u043A\u0430", "[f\u0254\u02D0k]", "Place the fork on the left side.", "\u0422\u0430\u043A\u0436\u0435 \xAB\u0440\u0430\u0437\u0432\u0438\u043B\u043A\u0430\xBB \u0438 fork \u0432 Git.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "shirt", "\u0440\u0443\u0431\u0430\u0448\u043A\u0430", "[\u0283\u025C\u02D0t]", "He wore a clean white shirt today.", "\u0424\u0443\u0442\u0431\u043E\u043B\u043A\u0430 \u2014 T-shirt.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "dress", "\u043F\u043B\u0430\u0442\u044C\u0435; \u043E\u0434\u0435\u0432\u0430\u0442\u044C\u0441\u044F", "[dres]", "That blue dress looks very nice.", "\u041C\u043D. \u0447. \u2014 dresses.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "coat", "\u043F\u0430\u043B\u044C\u0442\u043E, \u043A\u0443\u0440\u0442\u043A\u0430", "[k\u0259\u028At]", "Put on your warm coat; it is snowing.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "shoe", "\u0442\u0443\u0444\u043B\u044F, \u0431\u043E\u0442\u0438\u043D\u043E\u043A", "[\u0283u\u02D0]", "Take off your shoes inside the house.", "\u041E\u0431\u044B\u0447\u043D\u043E \u0432\u043E \u043C\u043D. \u0447. \u2014 shoes.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "hat", "\u0448\u043B\u044F\u043F\u0430, \u0448\u0430\u043F\u043A\u0430", "[h\xE6t]", "Wear a light hat under the bright sun.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "money", "\u0434\u0435\u043D\u044C\u0433\u0438", "[\u02C8m\u028Cn.i]", "Count your money before leaving the store.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435!", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A1", "price", "\u0446\u0435\u043D\u0430", "[pra\u026As]", "The price of this textbook is fair.", "What is the price of...?", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A1", "shop", "\u043C\u0430\u0433\u0430\u0437\u0438\u043D", "[\u0283\u0252p]", "The small book shop opens at ten.", "\u0412 \u0430\u043C\u0435\u0440. \u0447\u0430\u0449\u0435 store.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "book", "\u043A\u043D\u0438\u0433\u0430; \u0431\u0440\u043E\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[b\u028Ak]", "Read one easy English book this month.", "\u0413\u043B\u0430\u0433\u043E\u043B: book a ticket.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "paper", "\u0431\u0443\u043C\u0430\u0433\u0430; \u0441\u0442\u0430\u0442\u044C\u044F", "[\u02C8pe\u026A.p\u0259r]", "Write five words on a piece of paper.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0432 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0438 \xAB\u0431\u0443\u043C\u0430\u0433\u0430\xBB.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "pencil", "\u043A\u0430\u0440\u0430\u043D\u0434\u0430\u0448", "[\u02C8pen.s\u0259l]", "Use a pencil for quick drafts.", "\u0420\u0443\u0447\u043A\u0430 \u2014 pen.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  // Еда, напитки и природа (35)
  ["en", "word", "A1", "water", "\u0432\u043E\u0434\u0430", "[\u02C8w\u0254\u02D0.t\u0259r]", "Clean water is necessary for life.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "bread", "\u0445\u043B\u0435\u0431", "[bred]", "Buy one loaf of fresh bread.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 (a slice of bread).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "milk", "\u043C\u043E\u043B\u043E\u043A\u043E", "[m\u026Alk]", "Do you take milk in your coffee?", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "tea", "\u0447\u0430\u0439", "[ti\u02D0]", "Green tea helps me stay calm.", "A cup of tea.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "coffee", "\u043A\u043E\u0444\u0435", "[\u02C8k\u0252f.i]", "We had morning coffee before class.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "sugar", "\u0441\u0430\u0445\u0430\u0440", "[\u02C8\u0283\u028A\u0261.\u0259r]", "I drink black tea without sugar.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "salt", "\u0441\u043E\u043B\u044C", "[s\u0254\u02D0lt]", "Add a little salt to the rice.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "rice", "\u0440\u0438\u0441", "[ra\u026As]", "Steamed rice goes well with fish.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "soup", "\u0441\u0443\u043F", "[su\u02D0p]", "Hot vegetable soup warms you up.", "A bowl of soup.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "meat", "\u043C\u044F\u0441\u043E", "[mi\u02D0t]", "Cook the meat slowly with herbs.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "fish", "\u0440\u044B\u0431\u0430", "[f\u026A\u0283]", "We ate grilled fish by the sea.", "\u041C\u043D. \u0447. \u0442\u0430\u043A\u0436\u0435 fish!", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "egg", "\u044F\u0439\u0446\u043E", "[e\u0261]", "She boiled two eggs for breakfast.", "\u0418\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "cheese", "\u0441\u044B\u0440", "[t\u0283i\u02D0z]", "Put a slice of cheese on the bread.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "butter", "\u0441\u043B\u0438\u0432\u043E\u0447\u043D\u043E\u0435 \u043C\u0430\u0441\u043B\u043E", "[\u02C8b\u028Ct.\u0259r]", "Keep the butter in the cold fridge.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "fruit", "\u0444\u0440\u0443\u043A\u0442\u044B", "[fru\u02D0t]", "Fresh fruit is a healthy snack.", "\u041E\u0431\u044B\u0447\u043D\u043E \u043D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "apple", "\u044F\u0431\u043B\u043E\u043A\u043E", "[\u02C8\xE6p.\u0259l]", "An apple a day keeps the doctor away.", "\u0421 \u0430\u0440\u0442\u0438\u043A\u043B\u0435\u043C an.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "orange", "\u0430\u043F\u0435\u043B\u044C\u0441\u0438\u043D; \u043E\u0440\u0430\u043D\u0436\u0435\u0432\u044B\u0439", "[\u02C8\u0252r.\u026And\u0292]", "She drinks fresh orange juice.", "\u0421 \u0430\u0440\u0442\u0438\u043A\u043B\u0435\u043C an.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "juice", "\u0441\u043E\u043A", "[d\u0292u\u02D0s]", "A glass of apple juice, please.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "dinner", "\u0443\u0436\u0438\u043D", "[\u02C8d\u026An.\u0259r]", "Our family eats dinner at seven.", "Have dinner \u2014 \u0431\u0435\u0437 \u0430\u0440\u0442\u0438\u043A\u043B\u044F.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "lunch", "\u043E\u0431\u0435\u0434", "[l\u028Cnt\u0283]", "Let us meet for lunch near the park.", "Have lunch \u2014 \u0431\u0435\u0437 \u0430\u0440\u0442\u0438\u043A\u043B\u044F.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "food", "\u0435\u0434\u0430, \u043F\u0438\u0449\u0430", "[fu\u02D0d]", "Local food tastes fresh and simple.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "tree", "\u0434\u0435\u0440\u0435\u0432\u043E", "[tri\u02D0]", "Old maple trees line the street.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "flower", "\u0446\u0432\u0435\u0442\u043E\u043A", "[\u02C8fla\u028A.\u0259r]", "Spring flowers cover the small yard.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 flour (\u043C\u0443\u043A\u0430).", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "grass", "\u0442\u0440\u0430\u0432\u0430", "[\u0261r\u0251\u02D0s]", "Do not walk on the wet grass.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "rain", "\u0434\u043E\u0436\u0434\u044C; \u0438\u0434\u0442\u0438 (\u043E \u0434\u043E\u0436\u0434\u0435)", "[re\u026An]", "Light rain fell all afternoon.", "It rains \u2014 \u0431\u0435\u0437\u043B\u0438\u0447\u043D\u043E\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "snow", "\u0441\u043D\u0435\u0433; \u0438\u0434\u0442\u0438 (\u043E \u0441\u043D\u0435\u0433\u0435)", "[sn\u0259\u028A]", "Deep snow covered the quiet road.", "It is snowing.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "wind", "\u0432\u0435\u0442\u0435\u0440", "[w\u026And]", "A cool wind blows from the lake.", "\u0413\u043B\u0430\u0433\u043E\u043B wind [wa\u026And] \u2014 \u0437\u0430\u0432\u043E\u0434\u0438\u0442\u044C.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "sun", "\u0441\u043E\u043B\u043D\u0446\u0435", "[s\u028Cn]", "The sun rises early in June.", "\u0412\u0441\u0435\u0433\u0434\u0430 \u0441 \u0430\u0440\u0442\u0438\u043A\u043B\u0435\u043C the: the sun.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "moon", "\u043B\u0443\u043D\u0430", "[mu\u02D0n]", "A bright moon shone over the river.", "\u0412\u0441\u0435\u0433\u0434\u0430 \u0441 \u0430\u0440\u0442\u0438\u043A\u043B\u0435\u043C the: the moon.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "star", "\u0437\u0432\u0435\u0437\u0434\u0430", "[st\u0251\u02D0r]", "You can see hundreds of stars outside.", "\u0422\u0430\u043A\u0436\u0435 \xAB\u0437\u043D\u0430\u043C\u0435\u043D\u0438\u0442\u043E\u0441\u0442\u044C\xBB.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "sky", "\u043D\u0435\u0431\u043E", "[ska\u026A]", "The sky turned soft pink at sunset.", "In the sky.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "sea", "\u043C\u043E\u0440\u0435", "[si\u02D0]", "We swam in the warm blue sea.", "By the sea \u2014 \u0443 \u043C\u043E\u0440\u044F.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "lake", "\u043E\u0437\u0435\u0440\u043E", "[le\u026Ak]", "A quiet path runs around the lake.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "animal", "\u0436\u0438\u0432\u043E\u0442\u043D\u043E\u0435", "[\u02C8\xE6n.\u026A.m\u0259l]", "Which wild animal runs the fastest?", "\u0421 \u0430\u0440\u0442\u0438\u043A\u043B\u0435\u043C an.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "bird", "\u043F\u0442\u0438\u0446\u0430", "[b\u025C\u02D0d]", "Birds sing loudly in the morning.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  // Город, время и базовые действия (50)
  ["en", "word", "A1", "city", "\u0433\u043E\u0440\u043E\u0434", "[\u02C8s\u026At.i]", "Kyoto is a peaceful historic city.", "\u041C\u043D. \u0447. \u2014 cities.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "town", "\u043D\u0435\u0431\u043E\u043B\u044C\u0448\u043E\u0439 \u0433\u043E\u0440\u043E\u0434", "[ta\u028An]", "My parents live in a small coastal town.", "\u041C\u0435\u043D\u044C\u0448\u0435, \u0447\u0435\u043C city.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "road", "\u0434\u043E\u0440\u043E\u0433\u0430", "[r\u0259\u028Ad]", "The narrow road goes up the hill.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "park", "\u043F\u0430\u0440\u043A; \u043F\u0430\u0440\u043A\u043E\u0432\u0430\u0442\u044C", "[p\u0251\u02D0k]", "We walked through the quiet city park.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "bus", "\u0430\u0432\u0442\u043E\u0431\u0443\u0441", "[b\u028Cs]", "Take bus number twelve to the campus.", "By bus \u2014 \u0431\u0435\u0437 \u0430\u0440\u0442\u0438\u043A\u043B\u044F.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "train", "\u043F\u043E\u0435\u0437\u0434; \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[tre\u026An]", "The fast train leaves on time.", "Catch/miss the train.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "car", "\u043C\u0430\u0448\u0438\u043D\u0430", "[k\u0251\u02D0r]", "He parked the car behind the office.", "By car \u2014 \u043D\u0430 \u043C\u0430\u0448\u0438\u043D\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "plane", "\u0441\u0430\u043C\u043E\u043B\u0451\u0442", "[ple\u026An]", "Our plane lands early tomorrow morning.", "\u0421\u043E\u043A\u0440\u0430\u0449\u0435\u043D\u0438\u0435 \u043E\u0442 airplane.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "school", "\u0448\u043A\u043E\u043B\u0430", "[sku\u02D0l]", "Children go to school at eight.", "Go to school \u2014 \u0431\u0435\u0437 \u0430\u0440\u0442\u0438\u043A\u043B\u044F.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "university", "\u0443\u043D\u0438\u0432\u0435\u0440\u0441\u0438\u0442\u0435\u0442", "[\u02CCju\u02D0.n\u026A\u02C8v\u025C\u02D0.s\u0259.ti]", "She studies software engineering at university.", "\u0410\u0440\u0442\u0438\u043A\u043B\u044C a (\u0437\u0432\u0443\u043A [j]).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "office", "\u043E\u0444\u0438\u0441, \u043A\u0430\u0431\u0438\u043D\u0435\u0442", "[\u02C8\u0252f.\u026As]", "The team meets in the office on Tuesdays.", "\u0421 \u0430\u0440\u0442\u0438\u043A\u043B\u0435\u043C an.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A1", "hospital", "\u0431\u043E\u043B\u044C\u043D\u0438\u0446\u0430", "[\u02C8h\u0252s.p\u026A.t\u0259l]", "The hospital is two blocks from here.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "bank", "\u0431\u0430\u043D\u043A; \u0431\u0435\u0440\u0435\u0433 \u0440\u0435\u043A\u0438", "[b\xE6\u014Bk]", "The bank closes at five in the evening.", "\u0414\u0432\u0430 \u0447\u0430\u0441\u0442\u044B\u0445 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A1", "year", "\u0433\u043E\u0434", "[j\u026A\u0259r]", "Last year I visited two new countries.", "Next year / last year \u2014 \u0431\u0435\u0437 in.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "week", "\u043D\u0435\u0434\u0435\u043B\u044F", "[wi\u02D0k]", "Review your cards three times a week.", "Once a week \u2014 \u0440\u0430\u0437 \u0432 \u043D\u0435\u0434\u0435\u043B\u044E.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "today", "\u0441\u0435\u0433\u043E\u0434\u043D\u044F", "[t\u0259\u02C8de\u026A]", "We finished ten new cards today.", "\u0411\u0435\u0437 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430!", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "night", "\u043D\u043E\u0447\u044C", "[na\u026At]", "At night the street becomes completely silent.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: at night.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "afternoon", "\u0434\u0435\u043D\u044C (\u043F\u043E\u0441\u043B\u0435 \u043F\u043E\u043B\u0443\u0434\u043D\u044F)", "[\u02CC\u0251\u02D0f.t\u0259\u02C8nu\u02D0n]", "I usually practice in the afternoon.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: in the afternoon.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "open", "\u043E\u0442\u043A\u0440\u044B\u0432\u0430\u0442\u044C; \u043E\u0442\u043A\u0440\u044B\u0442\u044B\u0439", "[\u02C8\u0259\u028A.p\u0259n]", "Open your notebook to page five.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 close / closed.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "read", "\u0447\u0438\u0442\u0430\u0442\u044C", "[ri\u02D0d]", "Read this short dialogue out loud.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: read \u2013 read [red] \u2013 read.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "write", "\u043F\u0438\u0441\u0430\u0442\u044C", "[ra\u026At]", "Write one clear example for each word.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: write \u2013 wrote \u2013 written.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "learn", "\u0443\u0447\u0438\u0442\u044C, \u0443\u0437\u043D\u0430\u0432\u0430\u0442\u044C", "[l\u025C\u02D0n]", "We learn faster through short daily games.", "\u0422\u0430\u043A\u0436\u0435 \u0444\u043E\u0440\u043C\u0430 learnt (\u0431\u0440\u0438\u0442.).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "study", "\u0438\u0437\u0443\u0447\u0430\u0442\u044C, \u0443\u0447\u0438\u0442\u044C\u0441\u044F", "[\u02C8st\u028Cd.i]", "They study computer science together.", "\u0418\u0437\u0443\u0447\u0430\u0442\u044C \u043F\u0440\u0435\u0434\u043C\u0435\u0442 (\u0431\u0435\u0437 at).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "teach", "\u043E\u0431\u0443\u0447\u0430\u0442\u044C, \u043F\u0440\u0435\u043F\u043E\u0434\u0430\u0432\u0430\u0442\u044C", "[ti\u02D0t\u0283]", "Can you teach me that grammar rule?", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: teach \u2013 taught \u2013 taught.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "walk", "\u0433\u0443\u043B\u044F\u0442\u044C, \u0438\u0434\u0442\u0438 \u043F\u0435\u0448\u043A\u043E\u043C", "[w\u0254\u02D0k]", "I walk to college when the weather is good.", "\u0411\u0443\u043A\u0432\u0430 l \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "run", "\u0431\u0435\u0433\u0430\u0442\u044C; \u0437\u0430\u043F\u0443\u0441\u043A\u0430\u0442\u044C", "[r\u028Cn]", "Run the tests before pushing your code.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: run \u2013 ran \u2013 run.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A1", "sit", "\u0441\u0438\u0434\u0435\u0442\u044C", "[s\u026At]", "Sit comfortably and focus on the card.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: sit \u2013 sat \u2013 sat.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "stand", "\u0441\u0442\u043E\u044F\u0442\u044C", "[st\xE6nd]", "Stand up and stretch for a minute.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: stand \u2013 stood \u2013 stood.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "sleep", "\u0441\u043F\u0430\u0442\u044C", "[sli\u02D0p]", "Sleep at least seven hours before exams.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: sleep \u2013 slept \u2013 slept.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "wake", "\u043F\u0440\u043E\u0441\u044B\u043F\u0430\u0442\u044C\u0441\u044F, \u0431\u0443\u0434\u0438\u0442\u044C", "[we\u026Ak]", "I wake up at seven every weekday.", "\u0424\u0440\u0430\u0437\u043E\u0432\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B wake up.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "eat", "\u0435\u0441\u0442\u044C, \u043A\u0443\u0448\u0430\u0442\u044C", "[i\u02D0t]", "Eat a healthy breakfast every morning.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: eat \u2013 ate \u2013 eaten.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "drink", "\u043F\u0438\u0442\u044C", "[dr\u026A\u014Bk]", "Drink plenty of water during class.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: drink \u2013 drank \u2013 drunk.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "cook", "\u0433\u043E\u0442\u043E\u0432\u0438\u0442\u044C (\u0435\u0434\u0443)", "[k\u028Ak]", "My brother loves to cook simple pasta.", "\u041F\u043E\u0432\u0430\u0440 \u2014 cook (\u043D\u0435 cooker!).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "buy", "\u043F\u043E\u043A\u0443\u043F\u0430\u0442\u044C", "[ba\u026A]", "Buy fresh fruit at the morning market.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: buy \u2013 bought \u2013 bought.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "sell", "\u043F\u0440\u043E\u0434\u0430\u0432\u0430\u0442\u044C", "[sel]", "That store sells good paper notebooks.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: sell \u2013 sold \u2013 sold.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A1", "pay", "\u043F\u043B\u0430\u0442\u0438\u0442\u044C", "[pe\u026A]", "You can pay by card or cash.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: pay \u2013 paid \u2013 paid.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A1", "give", "\u0434\u0430\u0432\u0430\u0442\u044C", "[\u0261\u026Av]", "Give me a hint if I forget.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: give \u2013 gave \u2013 given.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "take", "\u0431\u0440\u0430\u0442\u044C; \u0437\u0430\u043D\u0438\u043C\u0430\u0442\u044C (\u0432\u0440\u0435\u043C\u044F)", "[te\u026Ak]", "This quiz will take only five minutes.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: take \u2013 took \u2013 taken.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "make", "\u0434\u0435\u043B\u0430\u0442\u044C, \u0441\u043E\u0437\u0434\u0430\u0432\u0430\u0442\u044C", "[me\u026Ak]", "Do not worry if you make a mistake.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: make \u2013 made \u2013 made.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "find", "\u043D\u0430\u0445\u043E\u0434\u0438\u0442\u044C", "[fa\u026And]", "Find the missing word in the sentence.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: find \u2013 found \u2013 found.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "lose", "\u0442\u0435\u0440\u044F\u0442\u044C; \u043F\u0440\u043E\u0438\u0433\u0440\u044B\u0432\u0430\u0442\u044C", "[lu\u02D0z]", "Do not lose your keys or your streak.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: lose \u2013 lost \u2013 lost.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "know", "\u0437\u043D\u0430\u0442\u044C", "[n\u0259\u028A]", "I know the meaning of this verb.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: know \u2013 knew \u2013 known.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "think", "\u0434\u0443\u043C\u0430\u0442\u044C", "[\u03B8\u026A\u014Bk]", "Think carefully before clicking an option.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: think \u2013 thought \u2013 thought.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "feel", "\u0447\u0443\u0432\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C", "[fi\u02D0l]", "I feel more confident with English today.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: feel \u2013 felt \u2013 felt.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "want", "\u0445\u043E\u0442\u0435\u0442\u044C", "[w\u0252nt]", "I want to speak English naturally.", "Want to + V1.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "need", "\u043D\u0443\u0436\u0434\u0430\u0442\u044C\u0441\u044F", "[ni\u02D0d]", "You need regular practice to remember words.", "Need + N / to V1.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "live", "\u0436\u0438\u0442\u044C", "[l\u026Av]", "They live near the river bridge.", "\u041A\u0430\u043A \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 [la\u026Av] \xAB\u043F\u0440\u044F\u043C\u043E\u0439 \u044D\u0444\u0438\u0440\xBB.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "work", "\u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C; \u0440\u0430\u0431\u043E\u0442\u0430", "[w\u025C\u02D0k]", "Every exercise works offline and online.", "\u0421\u0443\u0449. \u043E\u0431\u044B\u0447\u043D\u043E \u043D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A1", "play", "\u0438\u0433\u0440\u0430\u0442\u044C", "[ple\u026A]", "Play a short quiz round with your friend.", "Play + game/sport (\u0431\u0435\u0437 \u0430\u0440\u0442\u0438\u043A\u043B\u044F).", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "meet", "\u0432\u0441\u0442\u0440\u0435\u0447\u0430\u0442\u044C(\u0441\u044F)", "[mi\u02D0t]", "Let us meet outside the library at noon.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: meet \u2013 met \u2013 met.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  // Базовые прилагательные, наречия и глаголы (50)
  ["en", "word", "A1", "ask", "\u0441\u043F\u0440\u0430\u0448\u0438\u0432\u0430\u0442\u044C, \u043F\u0440\u043E\u0441\u0438\u0442\u044C", "[\u0251\u02D0sk]", "Ask questions whenever something is unclear.", "Ask for \u2014 \u043F\u0440\u043E\u0441\u0438\u0442\u044C \u043E \u0447\u0451\u043C-\u043B\u0438\u0431\u043E.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "say", "\u0441\u043A\u0430\u0437\u0430\u0442\u044C, \u0433\u043E\u0432\u043E\u0440\u0438\u0442\u044C", "[se\u026A]", "Please say that word one more time.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: say \u2013 said \u2013 said.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "tell", "\u0440\u0430\u0441\u0441\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C, \u0441\u043E\u043E\u0431\u0449\u0430\u0442\u044C", "[tel]", "Tell me about your favorite city.", "Tell + \u043A\u043E\u043C\u0443-\u043B\u0438\u0431\u043E (\u0431\u0435\u0437 to!).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "talk", "\u0440\u0430\u0437\u0433\u043E\u0432\u0430\u0440\u0438\u0432\u0430\u0442\u044C", "[t\u0254\u02D0k]", "Talk to your partner in English.", "Talk to / with someone.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "call", "\u0437\u0432\u043E\u043D\u0438\u0442\u044C; \u043D\u0430\u0437\u044B\u0432\u0430\u0442\u044C", "[k\u0254\u02D0l]", "Call me after the lesson finishes.", "\u0411\u0435\u0437 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 to!", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "start", "\u043D\u0430\u0447\u0438\u043D\u0430\u0442\u044C(\u0441\u044F)", "[st\u0251\u02D0t]", "Start with twenty easy words every day.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 begin.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "stop", "\u043E\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0442\u044C(\u0441\u044F)", "[st\u0252p]", "Stop and read the example sentence.", "\u041F\u043E\u0441\u043B\u0435 stop + V-ing = \u043F\u0440\u0435\u043A\u0440\u0430\u0442\u0438\u0442\u044C.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "send", "\u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C", "[send]", "Send a duel invite to your friend.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: send \u2013 sent \u2013 sent.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A1", "keep", "\u0445\u0440\u0430\u043D\u0438\u0442\u044C, \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0442\u044C", "[ki\u02D0p]", "Keep practicing to protect your streak.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: keep \u2013 kept \u2013 kept.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "turn", "\u043F\u043E\u0432\u043E\u0440\u0430\u0447\u0438\u0432\u0430\u0442\u044C; \u043E\u0447\u0435\u0440\u0435\u0434\u044C", "[t\u025C\u02D0n]", "Turn left at the next street corner.", "It is your turn \u2014 \u0442\u0432\u043E\u044F \u043E\u0447\u0435\u0440\u0435\u0434\u044C.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "move", "\u0434\u0432\u0438\u0433\u0430\u0442\u044C\u0441\u044F, \u043F\u0435\u0440\u0435\u0435\u0437\u0436\u0430\u0442\u044C", "[mu\u02D0v]", "Move the difficult cards to your study list.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 movement.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "stay", "\u043E\u0441\u0442\u0430\u0432\u0430\u0442\u044C\u0441\u044F", "[ste\u026A]", "Stay calm during the listening test.", "Stay at a hotel / stay home.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "try", "\u043F\u044B\u0442\u0430\u0442\u044C\u0441\u044F, \u043F\u0440\u043E\u0431\u043E\u0432\u0430\u0442\u044C", "[tra\u026A]", "Try typing the answer without a hint.", "Try to do / try doing.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "use", "\u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C", "[ju\u02D0z]", "Use flashcards when you have five minutes.", "\u0421\u0443\u0449. use \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F [ju\u02D0s].", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A1", "show", "\u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C", "[\u0283\u0259\u028A]", "Show the answer after you think first.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: show \u2013 showed \u2013 shown.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "hear", "\u0441\u043B\u044B\u0448\u0430\u0442\u044C", "[h\u026A\u0259r]", "Can you hear the speaker clearly?", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: hear \u2013 heard \u2013 heard.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "look", "\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C; \u0432\u044B\u0433\u043B\u044F\u0434\u0435\u0442\u044C", "[l\u028Ak]", "Look at the example below the word.", "Look at / look for / look like.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "beware", "\u043E\u0441\u0442\u0435\u0440\u0435\u0433\u0430\u0442\u044C\u0441\u044F", "[b\u026A\u02C8we\u0259r]", "Beware of false friends between languages.", "\u0413\u043B\u0430\u0433\u043E\u043B-\u043F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0435\u043D\u0438\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "good", "\u0445\u043E\u0440\u043E\u0448\u0438\u0439", "[\u0261\u028Ad]", "Good sleep helps your memory work.", "\u0421\u0442\u0435\u043F\u0435\u043D\u0438: better, the best.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "bad", "\u043F\u043B\u043E\u0445\u043E\u0439", "[b\xE6d]", "Missing one day is not a bad start.", "\u0421\u0442\u0435\u043F\u0435\u043D\u0438: worse, the worst.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "big", "\u0431\u043E\u043B\u044C\u0448\u043E\u0439", "[b\u026A\u0261]", "A big dictionary can feel scary at first.", "\u0423\u0434\u0432\u043E\u0435\u043D\u0438\u0435 \u0441\u043E\u0433\u043B\u0430\u0441\u043D\u043E\u0439: bigger.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "small", "\u043C\u0430\u043B\u0435\u043D\u044C\u043A\u0438\u0439", "[sm\u0254\u02D0l]", "Take small steps every single morning.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 little.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "long", "\u0434\u043B\u0438\u043D\u043D\u044B\u0439, \u0434\u043E\u043B\u0433\u0438\u0439", "[l\u0252\u014B]", "Read one long article every weekend.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 short.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "short", "\u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0439, \u043D\u0435\u0432\u044B\u0441\u043E\u043A\u0438\u0439", "[\u0283\u0254\u02D0t]", "Short sessions beat rare cramming nights.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 long / tall.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "fast", "\u0431\u044B\u0441\u0442\u0440\u044B\u0439; \u0431\u044B\u0441\u0442\u0440\u043E", "[f\u0251\u02D0st]", "Fast typing takes steady practice.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u043D\u0430\u0440\u0435\u0447\u0438\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u044E\u0442.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "slow", "\u043C\u0435\u0434\u043B\u0435\u043D\u043D\u044B\u0439", "[sl\u0259\u028A]", "Slow speech helps beginners hear endings.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 slowly.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "hot", "\u0433\u043E\u0440\u044F\u0447\u0438\u0439, \u0436\u0430\u0440\u043A\u0438\u0439", "[h\u0252t]", "Drink hot tea on a snowy evening.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 cold.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "cold", "\u0445\u043E\u043B\u043E\u0434\u043D\u044B\u0439", "[k\u0259\u028Ald]", "Winter mornings here are very cold.", "Catch a cold \u2014 \u043F\u0440\u043E\u0441\u0442\u0443\u0434\u0438\u0442\u044C\u0441\u044F.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "warm", "\u0442\u0451\u043F\u043B\u044B\u0439", "[w\u0254\u02D0m]", "Warm sunlight filled the reading room.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 cool.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "cool", "\u043F\u0440\u043E\u0445\u043B\u0430\u0434\u043D\u044B\u0439; \u043A\u043B\u0430\u0441\u0441\u043D\u044B\u0439", "[ku\u02D0l]", "Evening air feels cool after the rain.", "\u0420\u0430\u0437\u0433. \u2014 \xAB\u0437\u0434\u043E\u0440\u043E\u0432\u043E\xBB.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "new", "\u043D\u043E\u0432\u044B\u0439", "[nju\u02D0]", "Save five new words every morning.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 old.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "old", "\u0441\u0442\u0430\u0440\u044B\u0439", "[\u0259\u028Ald]", "Review old cards before adding more.", "\u0421\u0442\u0435\u043F\u0435\u043D\u0438: older / elder.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "young", "\u043C\u043E\u043B\u043E\u0434\u043E\u0439", "[j\u028C\u014B]", "Young learners pick up accents quickly.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 old.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "easy", "\u043B\u0451\u0433\u043A\u0438\u0439, \u043F\u0440\u043E\u0441\u0442\u043E\u0439", "[\u02C8i\u02D0.zi]", "This level feels easy after two weeks.", "\u0421\u0440\u0430\u0432\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u0430\u044F: easier.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "hard", "\u0442\u0440\u0443\u0434\u043D\u044B\u0439; \u0442\u0432\u0451\u0440\u0434\u044B\u0439; \u0443\u0441\u0435\u0440\u0434\u043D\u043E", "[h\u0251\u02D0d]", "Study hard, not just for hours.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u0442\u043E\u0436\u0435 hard (hardly = \u0435\u0434\u0432\u0430).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "happy", "\u0441\u0447\u0430\u0441\u0442\u043B\u0438\u0432\u044B\u0439, \u0434\u043E\u0432\u043E\u043B\u044C\u043D\u044B\u0439", "[\u02C8h\xE6p.i]", "I am happy with my weekly progress.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 sad.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "sad", "\u0433\u0440\u0443\u0441\u0442\u043D\u044B\u0439", "[s\xE6d]", "A sad song plays softly in the cafe.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 sadly.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A1", "busy", "\u0437\u0430\u043D\u044F\u0442\u044B\u0439", "[\u02C8b\u026Az.i]", "Even on a busy day, review ten cards.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: busy with.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A1", "free", "\u0441\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0439; \u0431\u0435\u0441\u043F\u043B\u0430\u0442\u043D\u044B\u0439", "[fri\u02D0]", "Are you free for a duel this evening?", "\u0421\u0432\u043E\u0431\u043E\u0434\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F \u2014 free time.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "full", "\u043F\u043E\u043B\u043D\u044B\u0439, \u0441\u044B\u0442\u044B\u0439", "[f\u028Al]", "My notebook is full of useful phrases.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: full of.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "breeze", "\u043B\u0451\u0433\u043A\u0438\u0439 \u0432\u0435\u0442\u0435\u0440\u043E\u043A", "[bri\u02D0z]", "A cool breeze came through the open window.", "\u0418\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "strong", "\u0441\u0438\u043B\u044C\u043D\u044B\u0439, \u043F\u0440\u043E\u0447\u043D\u044B\u0439", "[str\u0252\u014B]", "Build a strong foundation before B2.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 weak.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A1", "weak", "\u0441\u043B\u0430\u0431\u044B\u0439", "[wi\u02D0k]", "Repeat your weak words in typing mode.", "\u041E\u043C\u043E\u0444\u043E\u043D week (\u043D\u0435\u0434\u0435\u043B\u044F).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A1", "light", "\u0441\u0432\u0435\u0442; \u043B\u0451\u0433\u043A\u0438\u0439; \u0441\u0432\u0435\u0442\u043B\u044B\u0439", "[la\u026At]", "Morning light came through the window.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 heavy / dark.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "heavy", "\u0442\u044F\u0436\u0451\u043B\u044B\u0439", "[\u02C8hev.i]", "Heavy rain slowed the evening bus.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 light.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "dark", "\u0442\u0451\u043C\u043D\u044B\u0439", "[d\u0251\u02D0k]", "It gets dark early in December.", "\u0421\u0443\u0449. \u2014 in the dark.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "bright", "\u044F\u0440\u043A\u0438\u0439; \u0441\u043E\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[bra\u026At]", "A bright day makes walking pleasant.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 sunny / vivid.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A1", "right", "\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439; \u043F\u0440\u0430\u0432\u044B\u0439; \u043F\u0440\u0430\u0432\u043E", "[ra\u026At]", "You chose the right translation quickly.", "\u041E\u043C\u043E\u0444\u043E\u043D write (\u043F\u0438\u0441\u0430\u0442\u044C).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A1", "left", "\u043B\u0435\u0432\u044B\u0439; \u043D\u0430\u043B\u0435\u0432\u043E", "[left]", "The library sits on your left.", "\u0422\u0430\u043A\u0436\u0435 \u043F\u0440\u043E\u0448. \u0444\u043E\u0440\u043C\u0430 \u043E\u0442 leave.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A1", "always", "\u0432\u0441\u0435\u0433\u0434\u0430", "[\u02C8\u0254\u02D0l.we\u026Az]", "Always read the context sentence aloud.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u0447\u0430\u0441\u0442\u043E\u0442\u044B \u043F\u0435\u0440\u0435\u0434 \u0433\u043B\u0430\u0433\u043E\u043B\u043E\u043C.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"]
];

// server/dal/catalog/enWordsA2Extra.ts
var EN_WORDS_A2_EXTRA = [
  ["en", "word", "A2", "accept", "\u043F\u0440\u0438\u043D\u0438\u043C\u0430\u0442\u044C", "[\u0259k\u02C8sept]", "Please accept the friend request in the app.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 except (\u043A\u0440\u043E\u043C\u0435).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "accident", "\u043D\u0435\u0441\u0447\u0430\u0441\u0442\u043D\u044B\u0439 \u0441\u043B\u0443\u0447\u0430\u0439, \u0430\u0432\u0430\u0440\u0438\u044F", "[\u02C8\xE6k.s\u026A.d\u0259nt]", "By accident, I deleted the draft note.", "By accident \u2014 \u0441\u043B\u0443\u0447\u0430\u0439\u043D\u043E.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "across", "\u0447\u0435\u0440\u0435\u0437, \u043D\u0430\u043F\u0440\u043E\u0442\u0438\u0432", "[\u0259\u02C8kr\u0252s]", "Walk across the wooden bridge to the park.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433 \u043C\u0435\u0441\u0442\u0430 \u0438 \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u044F.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "action", "\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435", "[\u02C8\xE6k.\u0283\u0259n]", "Each correct action adds points to your streak.", "Take action \u2014 \u043F\u0440\u0438\u043D\u044F\u0442\u044C \u043C\u0435\u0440\u044B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "active", "\u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0439", "[\u02C8\xE6k.t\u026Av]", "Active recall builds stronger memory than rereading.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 passive.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "activity", "\u0437\u0430\u043D\u044F\u0442\u0438\u0435, \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C", "[\xE6k\u02C8t\u026Av.\u0259.ti]", "Check your weekly activity on the dashboard.", "\u041C\u043D. \u0447. \u2014 activities.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "actually", "\u043D\u0430 \u0441\u0430\u043C\u043E\u043C \u0434\u0435\u043B\u0435, \u0432\u043E\u043E\u0431\u0449\u0435-\u0442\u043E", "[\u02C8\xE6k.t\u0283u.\u0259.li]", "Actually, this rule is simpler than it looks.", "\u041B\u043E\u0436\u043D\u044B\u0439 \u0434\u0440\u0443\u0433: \u041D\u0415 \xAB\u0430\u043A\u0442\u0443\u0430\u043B\u044C\u043D\u043E\xBB!", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "add", "\u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0442\u044C", "[\xE6d]", "Add new terms directly from any article.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 remove / delete.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "adult", "\u0432\u0437\u0440\u043E\u0441\u043B\u044B\u0439", "[\u02C8\xE6d.\u028Clt]", "Adult learners benefit greatly from context.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "advantage", "\u043F\u0440\u0435\u0438\u043C\u0443\u0449\u0435\u0441\u0442\u0432\u043E", "[\u0259d\u02C8v\u0251\u02D0n.t\u026Ad\u0292]", "Audio examples are a clear advantage here.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 disadvantage.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "adventure", "\u043F\u0440\u0438\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435", "[\u0259d\u02C8ven.t\u0283\u0259r]", "Moving abroad feels like an exciting adventure.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "afraid", "\u0438\u0441\u043F\u0443\u0433\u0430\u043D\u043D\u044B\u0439, \u0431\u043E\u044F\u0449\u0438\u0439\u0441\u044F", "[\u0259\u02C8fre\u026Ad]", "Do not be afraid to make speaking mistakes.", "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F: be afraid of / to.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "against", "\u043F\u0440\u043E\u0442\u0438\u0432", "[\u0259\u02C8\u0261enst]", "Compete against a classmate in live quiz mode.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "age", "\u0432\u043E\u0437\u0440\u0430\u0441\u0442; \u044D\u043F\u043E\u0445\u0430", "[e\u026Ad\u0292]", "People of any age can learn a new language.", "At the age of \u2014 \u0432 \u0432\u043E\u0437\u0440\u0430\u0441\u0442\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "almost", "\u043F\u043E\u0447\u0442\u0438", "[\u02C8\u0254\u02D0l.m\u0259\u028Ast]", "I almost finished all A2 cards this week.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u043C\u0435\u0440\u044B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "alone", "\u043E\u0434\u0438\u043D, \u0432 \u043E\u0434\u0438\u043D\u043E\u0447\u0435\u0441\u0442\u0432\u0435", "[\u0259\u02C8l\u0259\u028An]", "You can study alone or invite a friend.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 lonely (\u043E\u0434\u0438\u043D\u043E\u043A\u0438\u0439).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "along", "\u0432\u0434\u043E\u043B\u044C, \u043F\u043E", "[\u0259\u02C8l\u0252\u014B]", "Cherry trees grow along the quiet canal.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433 \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u044F.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "already", "\u0443\u0436\u0435", "[\u0254\u02D0l\u02C8red.i]", "She already mastered sixty basic verbs.", "\u0427\u0430\u0441\u0442\u043E \u0441 Present Perfect.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "amount", "\u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E, \u0441\u0443\u043C\u043C\u0430", "[\u0259\u02C8ma\u028Ant]", "A small daily amount beats weekend cramming.", "\u0421 \u043D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u044B\u043C\u0438 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u043C\u0438!", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "angry", "\u0441\u0435\u0440\u0434\u0438\u0442\u044B\u0439, \u0437\u043B\u043E\u0439", "[\u02C8\xE6\u014B.\u0261ri]", "He was angry about the sudden train delay.", "Angry with (\u0447\u0435\u043B\u043E\u0432\u0435\u043A) / about (\u0444\u0430\u043A\u0442).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "announce", "\u043E\u0431\u044A\u044F\u0432\u043B\u044F\u0442\u044C", "[\u0259\u02C8na\u028Ans]", "They will announce exam results on Friday.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 announcement.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "apart", "\u043E\u0442\u0434\u0435\u043B\u044C\u043D\u043E, \u0432\u0440\u043E\u0437\u044C", "[\u0259\u02C8p\u0251\u02D0t]", "Keep the layers of code far apart.", "Apart from \u2014 \u043A\u0440\u043E\u043C\u0435, \u043F\u043E\u043C\u0438\u043C\u043E.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "apartment", "\u043A\u0432\u0430\u0440\u0442\u0438\u0440\u0430", "[\u0259\u02C8p\u0251\u02D0t.m\u0259nt]", "We rented a bright apartment near the park.", "\u0411\u0440\u0438\u0442. \u0432\u0430\u0440\u0438\u0430\u043D\u0442 \u2014 flat.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "appear", "\u043F\u043E\u044F\u0432\u043B\u044F\u0442\u044C\u0441\u044F; \u043A\u0430\u0437\u0430\u0442\u044C\u0441\u044F", "[\u0259\u02C8p\u026A\u0259r]", "Hints appear only when you ask for them.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 disappear.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "area", "\u043E\u0431\u043B\u0430\u0441\u0442\u044C, \u0440\u0430\u0439\u043E\u043D, \u043F\u043B\u043E\u0449\u0430\u0434\u044C", "[\u02C8e\u0259.ri.\u0259]", "Focus on one topic area each morning.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "article", "\u0441\u0442\u0430\u0442\u044C\u044F; \u0430\u0440\u0442\u0438\u043A\u043B\u044C", "[\u02C8\u0251\u02D0.t\u026A.k\u0259l]", "Read one short science article every day.", "\u0412 \u0433\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0435: a, an, the.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "asleep", "\u0441\u043F\u044F\u0449\u0438\u0439", "[\u0259\u02C8sli\u02D0p]", "The cat fell asleep on the warm chair.", "\u0422\u043E\u043B\u044C\u043A\u043E \u043A\u0430\u043A \u0447\u0430\u0441\u0442\u044C \u0441\u043A\u0430\u0437\u0443\u0435\u043C\u043E\u0433\u043E (fall asleep).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "attention", "\u0432\u043D\u0438\u043C\u0430\u043D\u0438\u0435", "[\u0259\u02C8ten.\u0283\u0259n]", "Pay attention to stress in long words.", "Pay attention to \u2014 \u043E\u0431\u0440\u0430\u0449\u0430\u0442\u044C \u0432\u043D\u0438\u043C\u0430\u043D\u0438\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "attract", "\u043F\u0440\u0438\u0432\u043B\u0435\u043A\u0430\u0442\u044C", "[\u0259\u02C8tr\xE6kt]", "Clean design attracts careful readers.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 attraction.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "audience", "\u0430\u0443\u0434\u0438\u0442\u043E\u0440\u0438\u044F, \u0437\u0440\u0438\u0442\u0435\u043B\u0438", "[\u02C8\u0254\u02D0.di.\u0259ns]", "Explain your architecture clearly to the audience.", "\u0421\u043E\u0431\u0438\u0440\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "average", "\u0441\u0440\u0435\u0434\u043D\u0438\u0439; \u0441\u0440\u0435\u0434\u043D\u0435\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435", "[\u02C8\xE6v.\u0259r.\u026Ad\u0292]", "Your average accuracy rose to ninety percent.", "On average \u2014 \u0432 \u0441\u0440\u0435\u0434\u043D\u0435\u043C.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "awake", "\u0431\u043E\u0434\u0440\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439", "[\u0259\u02C8we\u026Ak]", "Stay awake by mixing quiz and typing modes.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 asleep.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "band", "\u043C\u0443\u0437\u044B\u043A\u0430\u043B\u044C\u043D\u0430\u044F \u0433\u0440\u0443\u043F\u043F\u0430; \u043B\u0435\u043D\u0442\u0430", "[b\xE6nd]", "A local jazz band played near the river.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "basic", "\u0431\u0430\u0437\u043E\u0432\u044B\u0439, \u043E\u0441\u043D\u043E\u0432\u043D\u043E\u0439", "[\u02C8be\u026A.s\u026Ak]", "Start with basic greetings and daily verbs.", "\u0421\u0443\u0449. \u043C\u043D. \u0447. \u2014 basics.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "beautiful", "\u043A\u0440\u0430\u0441\u0438\u0432\u044B\u0439", "[\u02C8bju\u02D0.t\u026A.f\u0259l]", "Kyoto looks beautiful in late autumn.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 beauty.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "become", "\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C\u0441\u044F", "[b\u026A\u02C8k\u028Cm]", "Difficult words become familiar with review.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: become \u2013 became \u2013 become.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "believe", "\u0432\u0435\u0440\u0438\u0442\u044C, \u043F\u043E\u043B\u0430\u0433\u0430\u0442\u044C", "[b\u026A\u02C8li\u02D0v]", "I believe steady effort always wins.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 belief.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "below", "\u043D\u0438\u0436\u0435, \u043F\u043E\u0434", "[b\u026A\u02C8l\u0259\u028A]", "See the grammar note listed below.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 above.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "besides", "\u043A\u0440\u043E\u043C\u0435 \u0442\u043E\u0433\u043E, \u043F\u043E\u043C\u0438\u043C\u043E", "[b\u026A\u02C8sa\u026Adz]", "Besides words, save short useful patterns.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 beside (\u0440\u044F\u0434\u043E\u043C \u0441).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "between", "\u043C\u0435\u0436\u0434\u0443 (\u0434\u0432\u0443\u043C\u044F)", "[b\u026A\u02C8twi\u02D0n]", "Choose between study and review presets.", "\u0421\u0440\u0435\u0434\u0438 \u043C\u043D\u043E\u0433\u0438\u0445 \u2014 among.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "bill", "\u0441\u0447\u0451\u0442 (\u0432 \u043A\u0430\u0444\u0435, \u0437\u0430 \u0443\u0441\u043B\u0443\u0433\u0438)", "[b\u026Al]", "Ask for the bill after finishing dinner.", "\u0412 \u0430\u043C\u0435\u0440. \u0442\u0430\u043A\u0436\u0435 \xAB\u043A\u0443\u043F\u044E\u0440\u0430\xBB.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "blank", "\u043F\u0443\u0441\u0442\u043E\u0439; \u043F\u0440\u043E\u043F\u0443\u0441\u043A", "[bl\xE6\u014Bk]", "Fill in the blank using context clues.", "\u041A\u043B\u044E\u0447\u0435\u0432\u043E\u0435 \u0441\u043B\u043E\u0432\u043E \u0432 Cloze-\u0442\u0440\u0435\u043D\u0430\u0436\u0451\u0440\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "board", "\u0434\u043E\u0441\u043A\u0430; \u0441\u043E\u0432\u0435\u0442; \u0431\u043E\u0440\u0442", "[b\u0254\u02D0d]", "The teacher wrote examples on the board.", "On board \u2014 \u043D\u0430 \u0431\u043E\u0440\u0442\u0443.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "boring", "\u0441\u043A\u0443\u0447\u043D\u044B\u0439", "[\u02C8b\u0254\u02D0.r\u026A\u014B]", "Repetition is never boring with games.", "Bored \u2014 \u0441\u043A\u0443\u0447\u0430\u044E\u0449\u0438\u0439 (\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0435).", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "brain", "\u043C\u043E\u0437\u0433", "[bre\u026An]", "Your brain recalls tested items longer.", "Brainstorm \u2014 \u043C\u043E\u0437\u0433\u043E\u0432\u043E\u0439 \u0448\u0442\u0443\u0440\u043C.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "brave", "\u0441\u043C\u0435\u043B\u044B\u0439, \u0445\u0440\u0430\u0431\u0440\u044B\u0439", "[bre\u026Av]", "Be brave and speak from your very first week.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 bravery.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "break", "\u043F\u0435\u0440\u0435\u0440\u044B\u0432; \u043B\u043E\u043C\u0430\u0442\u044C", "[bre\u026Ak]", "Take a short break after twenty minutes.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: break \u2013 broke \u2013 broken.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "build", "\u0441\u0442\u0440\u043E\u0438\u0442\u044C, \u0441\u043E\u0437\u0434\u0430\u0432\u0430\u0442\u044C", "[b\u026Ald]", "Build your vocabulary step by step.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: build \u2013 built \u2013 built.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "business", "\u0431\u0438\u0437\u043D\u0435\u0441, \u0434\u0435\u043B\u043E", "[\u02C8b\u026Az.n\u0259s]", "Clear writing matters in modern business.", "\u041E\u0431\u044B\u0447\u043D\u043E \u043D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "calendar", "\u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C", "[\u02C8k\xE6l.\u0259n.d\u0259r]", "Mark your exam dates on the calendar.", "\u041E\u043A\u043E\u043D\u0447\u0430\u043D\u0438\u0435 -ar!", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "camera", "\u0444\u043E\u0442\u043E\u0430\u043F\u043F\u0430\u0440\u0430\u0442, \u043A\u0430\u043C\u0435\u0440\u0430", "[\u02C8k\xE6m.r\u0259]", "Bring your camera for the autumn trip.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "capital", "\u0441\u0442\u043E\u043B\u0438\u0446\u0430; \u0437\u0430\u0433\u043B\u0430\u0432\u043D\u0430\u044F \u0431\u0443\u043A\u0432\u0430", "[\u02C8k\xE6p.\u026A.t\u0259l]", "Write country names with a capital letter.", "\u0422\u0430\u043A\u0436\u0435 \xAB\u043A\u0430\u043F\u0438\u0442\u0430\u043B\xBB.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "card", "\u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430, \u043A\u0430\u0440\u0442\u0430", "[k\u0251\u02D0d]", "Each flash card tracks its own interval.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "career", "\u043A\u0430\u0440\u044C\u0435\u0440\u0430", "[k\u0259\u02C8r\u026A\u0259r]", "Strong English opens many career paths.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "cause", "\u043F\u0440\u0438\u0447\u0438\u043D\u0430; \u0432\u044B\u0437\u044B\u0432\u0430\u0442\u044C", "[k\u0254\u02D0z]", "Find the real cause of the typo.", "Cause + N + to V1.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "celebrate", "\u043F\u0440\u0430\u0437\u0434\u043D\u043E\u0432\u0430\u0442\u044C", "[\u02C8sel.\u0259.bre\u026At]", "Celebrate finishing every hundred cards.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 celebration.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "certain", "\u0443\u0432\u0435\u0440\u0435\u043D\u043D\u044B\u0439; \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0451\u043D\u043D\u044B\u0439", "[\u02C8s\u025C\u02D0.t\u0259n]", "Are you certain about that verb form?", "Be certain of / about.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "chance", "\u0448\u0430\u043D\u0441, \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u044C", "[t\u0283\u0251\u02D0ns]", "Give yourself a chance to review slowly.", "By chance \u2014 \u0441\u043B\u0443\u0447\u0430\u0439\u043D\u043E.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "character", "\u0445\u0430\u0440\u0430\u043A\u0442\u0435\u0440; \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436; \u0441\u0438\u043C\u0432\u043E\u043B", "[\u02C8k\xE6r.\u0259k.t\u0259r]", "Every character in Japanese holds meaning.", "\u0412 IT \u2014 \u0442\u0435\u043A\u0441\u0442\u043E\u0432\u044B\u0439 \u0441\u0438\u043C\u0432\u043E\u043B.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "check", "\u043F\u0440\u043E\u0432\u0435\u0440\u044F\u0442\u044C; \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0430", "[t\u0283ek]", "Check your spelling before pressing Enter.", "Check in / check out.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "circle", "\u043A\u0440\u0443\u0433; \u043E\u0431\u0432\u043E\u0434\u0438\u0442\u044C", "[\u02C8s\u025C\u02D0.k\u0259l]", "Circle the stressed syllable in each word.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "climb", "\u0432\u0437\u0431\u0438\u0440\u0430\u0442\u044C\u0441\u044F, \u043F\u043E\u0434\u043D\u0438\u043C\u0430\u0442\u044C\u0441\u044F", "[kla\u026Am]", "We climbed the stone steps to the shrine.", "\u0411\u0443\u043A\u0432\u0430 b \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "cloud", "\u043E\u0431\u043B\u0430\u043A\u043E", "[kla\u028Ad]", "Soft clouds covered the mountain peaks.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 cloudy.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "club", "\u043A\u043B\u0443\u0431, \u043A\u0440\u0443\u0436\u043E\u043A", "[kl\u028Cb]", "Join our campus English speaking club.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "coach", "\u0442\u0440\u0435\u043D\u0435\u0440; \u043C\u0435\u0436\u0434\u0443\u0433\u043E\u0440\u043E\u0434\u043D\u0438\u0439 \u0430\u0432\u0442\u043E\u0431\u0443\u0441", "[k\u0259\u028At\u0283]", "The language coach asked five quick questions.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "coast", "\u043F\u043E\u0431\u0435\u0440\u0435\u0436\u044C\u0435", "[k\u0259\u028Ast]", "Cool wind blows along the rocky coast.", "Coastal \u2014 \u043F\u0440\u0438\u0431\u0440\u0435\u0436\u043D\u044B\u0439.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "college", "\u043A\u043E\u043B\u043B\u0435\u0434\u0436, \u0432\u0443\u0437", "[\u02C8k\u0252l.\u026Ad\u0292]", "She met her study partner at college.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 colleague (\u043A\u043E\u043B\u043B\u0435\u0433\u0430).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "comfortable", "\u0443\u0434\u043E\u0431\u043D\u044B\u0439 (\u0444\u0438\u0437\u0438\u0447\u0435\u0441\u043A\u0438), \u043A\u043E\u043C\u0444\u043E\u0440\u0442\u043D\u044B\u0439", "[\u02C8k\u028Cm.f\u0259.t\u0259.b\u0259l]", "Find a comfortable chair for evening study.", "\u0427\u0438\u0442\u0430\u0435\u0442\u0441\u044F \u0432 3 \u0441\u043B\u043E\u0433\u0430: [\u02C8k\u028Cmf.t\u0259.b\u0259l].", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "company", "\u043A\u043E\u043C\u043F\u0430\u043D\u0438\u044F, \u043E\u0431\u0449\u0435\u0441\u0442\u0432\u043E", "[\u02C8k\u028Cm.p\u0259.ni]", "He applied to a local software company.", "\u041C\u043D. \u0447. \u2014 companies.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "complete", "\u043F\u043E\u043B\u043D\u044B\u0439; \u0437\u0430\u0432\u0435\u0440\u0448\u0430\u0442\u044C", "[k\u0259m\u02C8pli\u02D0t]", "Complete one short round before sleeping.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 completely.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "computer", "\u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440", "[k\u0259m\u02C8pju\u02D0.t\u0259r]", "The app runs smoothly on any computer.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "concert", "\u043A\u043E\u043D\u0446\u0435\u0440\u0442", "[\u02C8k\u0252n.s\u0259t]", "We booked tickets for the piano concert.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "continue", "\u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0430\u0442\u044C", "[k\u0259n\u02C8t\u026An.ju\u02D0]", "Continue reviewing missed words after lunch.", "Continue + to V1 / V-ing.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "control", "\u043A\u043E\u043D\u0442\u0440\u043E\u043B\u044C; \u0443\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C", "[k\u0259n\u02C8tr\u0259\u028Al]", "You control the pace of every session.", "\u0423\u0434\u0432\u043E\u0435\u043D\u0438\u0435 l: controlled.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "conversation", "\u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440, \u0431\u0435\u0441\u0435\u0434\u0430", "[\u02CCk\u0252n.v\u0259\u02C8se\u026A.\u0283\u0259n]", "Start a short conversation with the tutor.", "Make conversation.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "copy", "\u043A\u043E\u043F\u0438\u044F; \u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8k\u0252p.i]", "Copy useful phrases into your notebook.", "\u041C\u043D. \u0447. \u2014 copies.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "cost", "\u0441\u0442\u043E\u0438\u0442\u044C; \u0441\u0442\u043E\u0438\u043C\u043E\u0441\u0442\u044C", "[k\u0252st]", "Good books cost less than you expect.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: cost \u2013 cost \u2013 cost.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "count", "\u0441\u0447\u0438\u0442\u0430\u0442\u044C, \u043F\u043E\u0434\u0441\u0447\u0438\u0442\u044B\u0432\u0430\u0442\u044C", "[ka\u028Ant]", "Every single minute of practice counts.", "Count on \u2014 \u0440\u0430\u0441\u0441\u0447\u0438\u0442\u044B\u0432\u0430\u0442\u044C \u043D\u0430.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "country", "\u0441\u0442\u0440\u0430\u043D\u0430; \u0441\u0435\u043B\u044C\u0441\u043A\u0430\u044F \u043C\u0435\u0441\u0442\u043D\u043E\u0441\u0442\u044C", "[\u02C8k\u028Cn.tri]", "Each country keeps its own holiday habits.", "\u041C\u043D. \u0447. \u2014 countries.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "course", "\u043A\u0443\u0440\u0441; \u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435", "[k\u0254\u02D0s]", "Of course you can retry wrong answers.", "Of course \u2014 \u043A\u043E\u043D\u0435\u0447\u043D\u043E.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "cover", "\u043F\u043E\u043A\u0440\u044B\u0432\u0430\u0442\u044C; \u043E\u0431\u043B\u043E\u0436\u043A\u0430", "[\u02C8k\u028Cv.\u0259r]", "These topics cover everyday native speech.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "crowd", "\u0442\u043E\u043B\u043F\u0430", "[kra\u028Ad]", "A cheerful crowd gathered near the stage.", "Crowded \u2014 \u043C\u043D\u043E\u0433\u043E\u043B\u044E\u0434\u043D\u044B\u0439.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "cupboard", "\u043A\u0443\u0445\u043E\u043D\u043D\u044B\u0439 \u0448\u043A\u0430\u0444", "[\u02C8k\u028Cb.\u0259d]", "The tea cups are in the top cupboard.", "\u0411\u0443\u043A\u0432\u0430 p \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F!", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "dangerous", "\u043E\u043F\u0430\u0441\u043D\u044B\u0439", "[\u02C8de\u026An.d\u0292\u0259r.\u0259s]", "Wet stone stairs can be dangerous.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 danger.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "date", "\u0434\u0430\u0442\u0430; \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u0435", "[de\u026At]", "Save the start date of your project.", "Out of date \u2014 \u0443\u0441\u0442\u0430\u0440\u0435\u0432\u0448\u0438\u0439.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "deal", "\u0441\u0434\u0435\u043B\u043A\u0430; \u0441\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C\u0441\u044F", "[di\u02D0l]", "Deal with hard words in small groups.", "Deal with \u2014 \u0438\u043C\u0435\u0442\u044C \u0434\u0435\u043B\u043E \u0441.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "deep", "\u0433\u043B\u0443\u0431\u043E\u043A\u0438\u0439", "[di\u02D0p]", "Take a deep breath before your speech.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 depth.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "delicious", "\u043E\u0447\u0435\u043D\u044C \u0432\u043A\u0443\u0441\u043D\u044B\u0439", "[d\u026A\u02C8l\u026A\u0283.\u0259s]", "The warm miso soup was delicious.", "\u0421\u0438\u043B\u044C\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 (\u043D\u0435 very delicious).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "department", "\u043E\u0442\u0434\u0435\u043B, \u043A\u0430\u0444\u0435\u0434\u0440\u0430", "[d\u026A\u02C8p\u0251\u02D0t.m\u0259nt]", "Contact our software engineering department.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "desert", "\u043F\u0443\u0441\u0442\u044B\u043D\u044F", "[\u02C8dez.\u0259t]", "Very few plants survive in a dry desert.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 dessert (\u0434\u0435\u0441\u0435\u0440\u0442)!", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "design", "\u0434\u0438\u0437\u0430\u0439\u043D; \u043F\u0440\u043E\u0435\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[d\u026A\u02C8za\u026An]", "Design clear screens before writing styles.", "\u0411\u0443\u043A\u0432\u0430 g \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "difference", "\u0440\u0430\u0437\u043D\u0438\u0446\u0430, \u043E\u0442\u043B\u0438\u0447\u0438\u0435", "[\u02C8d\u026Af.\u0259r.\u0259ns]", "Notice the difference between borrow and lend.", "Make a difference \u2014 \u0438\u043C\u0435\u0442\u044C \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "dirty", "\u0433\u0440\u044F\u0437\u043D\u044B\u0439", "[\u02C8d\u025C\u02D0.ti]", "Wash dirty dishes right after dinner.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 clean.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "discover", "\u043E\u0431\u043D\u0430\u0440\u0443\u0436\u0438\u0432\u0430\u0442\u044C, \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u0442\u044C", "[d\u026A\u02C8sk\u028Cv.\u0259r]", "Discover new patterns in your daily reading.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 discovery.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "distance", "\u0440\u0430\u0441\u0441\u0442\u043E\u044F\u043D\u0438\u0435, \u0434\u0438\u0441\u0442\u0430\u043D\u0446\u0438\u044F", "[\u02C8d\u026As.t\u0259ns]", "The park is within walking distance.", "In the distance \u2014 \u0432\u0434\u0430\u043B\u0435\u043A\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "doubt", "\u0441\u043E\u043C\u043D\u0435\u043D\u0438\u0435; \u0441\u043E\u043C\u043D\u0435\u0432\u0430\u0442\u044C\u0441\u044F", "[da\u028At]", "Check your notes whenever you have a doubt.", "\u0411\u0443\u043A\u0432\u0430 b \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "draw", "\u0440\u0438\u0441\u043E\u0432\u0430\u0442\u044C; \u0442\u044F\u043D\u0443\u0442\u044C", "[dr\u0254\u02D0]", "Draw a simple diagram of your layers.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: draw \u2013 drew \u2013 drawn.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "dream", "\u043C\u0435\u0447\u0442\u0430; \u0441\u043E\u043D; \u043C\u0435\u0447\u0442\u0430\u0442\u044C", "[dri\u02D0m]", "Dream big and practice a little daily.", "Dream of / about.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "drop", "\u0440\u043E\u043D\u044F\u0442\u044C; \u043A\u0430\u043F\u043B\u044F; \u043F\u0430\u0434\u0430\u0442\u044C", "[dr\u0252p]", "Never drop a good habit after one miss.", "\u0423\u0434\u0432\u043E\u0435\u043D\u0438\u0435 p: dropped.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "during", "\u0432\u043E \u0432\u0440\u0435\u043C\u044F, \u0432 \u0442\u0435\u0447\u0435\u043D\u0438\u0435", "[\u02C8dj\u028A\u0259.r\u026A\u014B]", "Stay silent during the listening round.", "\u041F\u043E\u0441\u043B\u0435 during \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0441\u0443\u0449., \u043D\u0435 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "earth", "\u0437\u0435\u043C\u043B\u044F; \u043F\u043B\u0430\u043D\u0435\u0442\u0430 \u0417\u0435\u043C\u043B\u044F", "[\u025C\u02D0\u03B8]", "Take care of the earth for future generations.", "On earth \u2014 \u043D\u0430 \u0417\u0435\u043C\u043B\u0435.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "east", "\u0432\u043E\u0441\u0442\u043E\u043A", "[i\u02D0st]", "The sun rises in the east.", "In the east.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "education", "\u043E\u0431\u0440\u0430\u0437\u043E\u0432\u0430\u043D\u0438\u0435", "[\u02CCed\u0292.\u028A\u02C8ke\u026A.\u0283\u0259n]", "Good education teaches you how to learn.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "electricity", "\u044D\u043B\u0435\u043A\u0442\u0440\u0438\u0447\u0435\u0441\u0442\u0432\u043E", "[\u026A\u02CClek\u02C8tr\u026As.\u0259.ti]", "The storm cut the electricity for an hour.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "else", "\u0435\u0449\u0451, \u0434\u0440\u0443\u0433\u043E\u0439", "[els]", "Would you like to add anything else?", "After what / who / anything.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "employ", "\u043D\u0430\u043D\u0438\u043C\u0430\u0442\u044C \u043D\u0430 \u0440\u0430\u0431\u043E\u0442\u0443", "[\u026Am\u02C8pl\u0254\u026A]", "That studio employs forty engineers.", "\u0420\u0430\u0431\u043E\u0442\u043D\u0438\u043A \u2014 employee.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "enjoy", "\u043D\u0430\u0441\u043B\u0430\u0436\u0434\u0430\u0442\u044C\u0441\u044F, \u043B\u044E\u0431\u0438\u0442\u044C", "[\u026An\u02C8d\u0292\u0254\u026A]", "I enjoy solving word puzzles at night.", "\u041F\u043E\u0441\u043B\u0435 enjoy \u2014 \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 (-ing)!", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "enough", "\u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u043E", "[\u026A\u02C8n\u028Cf]", "Five minutes is enough for a quick quiz.", "Adj + enough / enough + N.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "enter", "\u0432\u0445\u043E\u0434\u0438\u0442\u044C; \u0432\u0432\u043E\u0434\u0438\u0442\u044C", "[\u02C8en.t\u0259r]", "Enter your answer without extra punctuation.", "\u0411\u0435\u0437 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 into (\u0434\u043B\u044F \u043F\u043E\u043C\u0435\u0449\u0435\u043D\u0438\u0439).", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "especially", "\u043E\u0441\u043E\u0431\u0435\u043D\u043D\u043E", "[\u026A\u02C8spe\u0283.\u0259l.i]", "Review verbs, especially irregular past forms.", "\u0427\u0430\u0441\u0442\u043E\u0435 \u0432\u0432\u043E\u0434\u043D\u043E\u0435 \u043D\u0430\u0440\u0435\u0447\u0438\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "event", "\u0441\u043E\u0431\u044B\u0442\u0438\u0435, \u043C\u0435\u0440\u043E\u043F\u0440\u0438\u044F\u0442\u0438\u0435", "[\u026A\u02C8vent]", "The defense is our main event in December.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "ever", "\u043A\u043E\u0433\u0434\u0430-\u043B\u0438\u0431\u043E", "[\u02C8ev.\u0259r]", "Have you ever tried shadowing audio?", "\u041E\u0431\u044B\u0447\u043D\u043E \u0432 \u0432\u043E\u043F\u0440\u043E\u0441\u0430\u0445 \u0438 \u043E\u0442\u0440\u0438\u0446\u0430\u043D\u0438\u044F\u0445.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "exact", "\u0442\u043E\u0447\u043D\u044B\u0439", "[\u026A\u0261\u02C8z\xE6kt]", "Look up the exact meaning in context.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 exactly.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "excellent", "\u043E\u0442\u043B\u0438\u0447\u043D\u044B\u0439, \u043F\u0440\u0435\u0432\u043E\u0441\u0445\u043E\u0434\u043D\u044B\u0439", "[\u02C8ek.s\u0259l.\u0259nt]", "Excellent work on your typing sprint!", "\u0421\u0438\u043B\u044C\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "excited", "\u0432\u0437\u0432\u043E\u043B\u043D\u043E\u0432\u0430\u043D\u043D\u044B\u0439, \u0440\u0430\u0434\u043E\u0441\u0442\u043D\u044B\u0439", "[\u026Ak\u02C8sa\u026A.t\u026Ad]", "She felt excited about her first trip.", "Exciting \u2014 \u0432\u044B\u0437\u044B\u0432\u0430\u044E\u0449\u0438\u0439 \u0432\u043E\u0441\u0442\u043E\u0440\u0433.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "exercise", "\u0443\u043F\u0440\u0430\u0436\u043D\u0435\u043D\u0438\u0435; \u0437\u0430\u0440\u044F\u0434\u043A\u0430", "[\u02C8ek.s\u0259.sa\u026Az]", "Short exercises train memory faster.", "Do exercise / exercises.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "exist", "\u0441\u0443\u0449\u0435\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C", "[\u026A\u0261\u02C8z\u026Ast]", "Many idioms exist only in spoken speech.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 existence.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "explore", "\u0438\u0441\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C, \u0438\u0437\u0443\u0447\u0430\u0442\u044C", "[\u026Ak\u02C8spl\u0254\u02D0r]", "Explore topics from travel to engineering.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 exploration.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "fact", "\u0444\u0430\u043A\u0442", "[f\xE6kt]", "In fact, you know more than you think.", "In fact \u2014 \u043D\u0430 \u0441\u0430\u043C\u043E\u043C \u0434\u0435\u043B\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "fail", "\u043F\u0440\u043E\u0432\u0430\u043B\u0438\u0442\u044C; \u043F\u043E\u0442\u0435\u0440\u043F\u0435\u0442\u044C \u043D\u0435\u0443\u0434\u0430\u0447\u0443", "[fe\u026Al]", "Do not worry if you fail a hard card once.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 pass / succeed.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "fair", "\u0441\u043F\u0440\u0430\u0432\u0435\u0434\u043B\u0438\u0432\u044B\u0439; \u044F\u0440\u043C\u0430\u0440\u043A\u0430", "[fe\u0259r]", "That scoring rule feels fair and clear.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 unfair.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "famous", "\u0437\u043D\u0430\u043C\u0435\u043D\u0438\u0442\u044B\u0439", "[\u02C8fe\u026A.m\u0259s]", "The town is famous for its paper craft.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: famous for.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "favorite", "\u043B\u044E\u0431\u0438\u043C\u044B\u0439", "[\u02C8fe\u026A.v\u0259r.\u026At]", "What is your favorite exercise mode?", "\u0411\u0440\u0438\u0442.: favourite.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "fever", "\u0442\u0435\u043C\u043F\u0435\u0440\u0430\u0442\u0443\u0440\u0430, \u0436\u0430\u0440", "[\u02C8fi\u02D0.v\u0259r]", "Rest at home if you have a fever.", "Have a fever \u2014 \u0438\u043C\u0435\u0442\u044C \u0442\u0435\u043C\u043F\u0435\u0440\u0430\u0442\u0443\u0440\u0443.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "field", "\u043F\u043E\u043B\u0435; \u0441\u0444\u0435\u0440\u0430 \u0434\u0435\u044F\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u0438", "[fi\u02D0ld]", "English is useful in every tech field.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "fill", "\u0437\u0430\u043F\u043E\u043B\u043D\u044F\u0442\u044C, \u043D\u0430\u043F\u043E\u043B\u043D\u044F\u0442\u044C", "[f\u026Al]", "Fill the gaps using the right verb tense.", "Fill in / fill out.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "final", "\u0438\u0442\u043E\u0433\u043E\u0432\u044B\u0439, \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439", "[\u02C8fa\u026A.n\u0259l]", "Review weak cards before the final exam.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 finally.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "fix", "\u0447\u0438\u043D\u0438\u0442\u044C, \u0438\u0441\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C", "[f\u026Aks]", "Fix the bug before running the demo.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 repair.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "follow", "\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C; \u043F\u043E\u043D\u0438\u043C\u0430\u0442\u044C", "[\u02C8f\u0252l.\u0259\u028A]", "Follow your daily goal for thirty days.", "Follow instructions.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "form", "\u0444\u043E\u0440\u043C\u0430, \u0430\u043D\u043A\u0435\u0442\u0430; \u0444\u043E\u0440\u043C\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[f\u0254\u02D0m]", "Save the base form of every new verb.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "forward", "\u0432\u043F\u0435\u0440\u0451\u0434", "[\u02C8f\u0254\u02D0.w\u0259d]", "I look forward to seeing your progress.", "Look forward to + V-ing!", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "fresh", "\u0441\u0432\u0435\u0436\u0438\u0439", "[fre\u0283]", "Open the window for fresh morning air.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 stale.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "future", "\u0431\u0443\u0434\u0443\u0449\u0435\u0435", "[\u02C8fju\u02D0.t\u0283\u0259r]", "In the future, add more languages to your deck.", "In the future.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "game", "\u0438\u0433\u0440\u0430", "[\u0261e\u026Am]", "A quick word game boosts daily motivation.", "Play a game.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "gift", "\u043F\u043E\u0434\u0430\u0440\u043E\u043A; \u0434\u0430\u0440", "[\u0261\u026Aft]", "She gave him a Japanese tea cup as a gift.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 present.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "grade", "\u043E\u0446\u0435\u043D\u043A\u0430; \u043A\u043B\u0430\u0441\u0441", "[\u0261re\u026Ad]", "Careful testing helps earn a top grade.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "ground", "\u0437\u0435\u043C\u043B\u044F, \u043F\u043E\u0447\u0432\u0430", "[\u0261ra\u028And]", "Leaves fell gently onto the wet ground.", "On the ground.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "group", "\u0433\u0440\u0443\u043F\u043F\u0430", "[\u0261ru\u02D0p]", "Study in a small group to practice speaking.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "grow", "\u0440\u0430\u0441\u0442\u0438; \u0432\u044B\u0440\u0430\u0449\u0438\u0432\u0430\u0442\u044C", "[\u0261r\u0259\u028A]", "Your vocabulary will grow faster every month.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: grow \u2013 grew \u2013 grown.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "guest", "\u0433\u043E\u0441\u0442\u044C", "[\u0261est]", "A guest can preview cards before signing up.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "guide", "\u0440\u0443\u043A\u043E\u0432\u043E\u0434\u0441\u0442\u0432\u043E; \u0433\u0438\u0434", "[\u0261a\u026Ad]", "Follow this short guide to import CSV lists.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "healthy", "\u0437\u0434\u043E\u0440\u043E\u0432\u044B\u0439, \u043F\u043E\u043B\u0435\u0437\u043D\u044B\u0439", "[\u02C8hel.\u03B8i]", "Short walks keep both mind and body healthy.", "\u041E\u0442 \u0441\u0443\u0449. health.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "height", "\u0440\u043E\u0441\u0442, \u0432\u044B\u0441\u043E\u0442\u0430", "[ha\u026At]", "Measure the height of the wooden shelf.", "\u041E\u0442 \u043F\u0440\u0438\u043B. high.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "helpful", "\u043F\u043E\u043B\u0435\u0437\u043D\u044B\u0439, \u043E\u0442\u0437\u044B\u0432\u0447\u0438\u0432\u044B\u0439", "[\u02C8help.f\u0259l]", "Her grammar tips were very helpful.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 unhelpful.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "hide", "\u043F\u0440\u044F\u0442\u0430\u0442\u044C(\u0441\u044F)", "[ha\u026Ad]", "Hide the translation until you recall it.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: hide \u2013 hid \u2013 hidden.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "history", "\u0438\u0441\u0442\u043E\u0440\u0438\u044F", "[\u02C8h\u026As.t\u0259r.i]", "Read the short history of your favorite city.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "hobby", "\u0445\u043E\u0431\u0431\u0438, \u0443\u0432\u043B\u0435\u0447\u0435\u043D\u0438\u0435", "[\u02C8h\u0252b.i]", "Reading foreign novels is my main hobby.", "\u041C\u043D. \u0447. \u2014 hobbies.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "hold", "\u0434\u0435\u0440\u0436\u0430\u0442\u044C; \u043F\u0440\u043E\u0432\u043E\u0434\u0438\u0442\u044C", "[h\u0259\u028Ald]", "Hold on while I check the dictionary.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: hold \u2013 held \u2013 held.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "holiday", "\u043E\u0442\u043F\u0443\u0441\u043A, \u043F\u0440\u0430\u0437\u0434\u043D\u0438\u043A", "[\u02C8h\u0252l.\u026A.de\u026A]", "We plan a holiday in Kyoto next spring.", "\u0412 \u0430\u043C\u0435\u0440. \u2014 vacation.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "hope", "\u043D\u0430\u0434\u0435\u0436\u0434\u0430; \u043D\u0430\u0434\u0435\u044F\u0442\u044C\u0441\u044F", "[h\u0259\u028Ap]", "I hope you enjoy this new word mode.", "Hope to do / hope that.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "human", "\u0447\u0435\u043B\u043E\u0432\u0435\u0447\u0435\u0441\u043A\u0438\u0439; \u0447\u0435\u043B\u043E\u0432\u0435\u043A", "[\u02C8hju\u02D0.m\u0259n]", "Human memory grows stronger with spacing.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "hurry", "\u0441\u043F\u0435\u0448\u0438\u0442\u044C; \u0441\u043F\u0435\u0448\u043A\u0430", "[\u02C8h\u028Cr.i]", "Do not hurry; read the example sentence.", "In a hurry \u2014 \u0432 \u0441\u043F\u0435\u0448\u043A\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "hurt", "\u0431\u043E\u043B\u0435\u0442\u044C; \u043F\u0440\u0438\u0447\u0438\u043D\u044F\u0442\u044C \u0431\u043E\u043B\u044C", "[h\u025C\u02D0t]", "Sit straight so your back does not hurt.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: hurt \u2013 hurt \u2013 hurt.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "idea", "\u0438\u0434\u0435\u044F, \u043C\u044B\u0441\u043B\u044C", "[a\u026A\u02C8d\u026A\u0259]", "Exporting your deck is a practical idea.", "Have an idea.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "imagine", "\u043F\u0440\u0435\u0434\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C, \u0432\u043E\u043E\u0431\u0440\u0430\u0436\u0430\u0442\u044C", "[\u026A\u02C8m\xE6d\u0292.\u026An]", "Imagine using this word in real conversation.", "\u041F\u043E\u0441\u043B\u0435 imagine \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "impossible", "\u043D\u0435\u0432\u043E\u0437\u043C\u043E\u0436\u043D\u044B\u0439", "[\u026Am\u02C8p\u0252s.\u0259.b\u0259l]", "Consistency makes big goals feel less impossible.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 possible.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "information", "\u0438\u043D\u0444\u043E\u0440\u043C\u0430\u0446\u0438\u044F", "[\u02CC\u026An.f\u0259\u02C8me\u026A.\u0283\u0259n]", "Save useful information right inside the card.", "\u0412\u0441\u0435\u0433\u0434\u0430 \u043D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435! \u0411\u0435\u0437 -s.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "insect", "\u043D\u0430\u0441\u0435\u043A\u043E\u043C\u043E\u0435", "[\u02C8\u026An.sekt]", "Small insects live near the moss garden.", "\u0421 \u0430\u0440\u0442\u0438\u043A\u043B\u0435\u043C an.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "A2", "instrument", "\u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442", "[\u02C8\u026An.str\u0259.m\u0259nt]", "She plays a traditional wooden instrument.", "\u041C\u0443\u0437\u044B\u043A\u0430\u043B\u044C\u043D\u044B\u0439 \u0438\u043B\u0438 \u0440\u0430\u0431\u043E\u0447\u0438\u0439 \u043F\u0440\u0438\u0431\u043E\u0440.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "interested", "\u0437\u0430\u0438\u043D\u0442\u0435\u0440\u0435\u0441\u043E\u0432\u0430\u043D\u043D\u044B\u0439", "[\u02C8\u026An.tr\u0259s.t\u026Ad]", "Are you interested in learning Japanese too?", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: interested in + N/-ing.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "interesting", "\u0438\u043D\u0442\u0435\u0440\u0435\u0441\u043D\u044B\u0439", "[\u02C8\u026An.tr\u0259s.t\u026A\u014B]", "That podcast shared three interesting idioms.", "\u041E \u043F\u0440\u0435\u0434\u043C\u0435\u0442\u0435, \u043D\u0435 \u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "international", "\u043C\u0435\u0436\u0434\u0443\u043D\u0430\u0440\u043E\u0434\u043D\u044B\u0439", "[\u02CC\u026An.t\u0259\u02C8n\xE6\u0283.\u0259n.\u0259l]", "English serves as an international bridge.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "interview", "\u0441\u043E\u0431\u0435\u0441\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u0435; \u0438\u043D\u0442\u0435\u0440\u0432\u044C\u044E", "[\u02C8\u026An.t\u0259.vju\u02D0]", "Practice answering common interview questions aloud.", "Job interview.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "introduce", "\u043F\u0440\u0435\u0434\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C, \u0437\u043D\u0430\u043A\u043E\u043C\u0438\u0442\u044C", "[\u02CC\u026An.tr\u0259\u02C8dju\u02D0s]", "Introduce yourself in five short English sentences.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 introduction.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "invent", "\u0438\u0437\u043E\u0431\u0440\u0435\u0442\u0430\u0442\u044C", "[\u026An\u02C8vent]", "Teams invent cleaner tools every year.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 invention.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "join", "\u043F\u0440\u0438\u0441\u043E\u0435\u0434\u0438\u043D\u044F\u0442\u044C\u0441\u044F", "[d\u0292\u0254\u026An]", "Join a duel room using its short code.", "\u0411\u0435\u0437 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 to!", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "joke", "\u0448\u0443\u0442\u043A\u0430; \u0448\u0443\u0442\u0438\u0442\u044C", "[d\u0292\u0259\u028Ak]", "Tell a simple joke to lighten the mood.", "Tell a joke (\u043D\u0435 say!).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "kind", "\u0434\u043E\u0431\u0440\u044B\u0439; \u0432\u0438\u0434, \u0442\u0438\u043F", "[ka\u026And]", "What kind of words do you forget most?", "Kind of \u2014 \u0441\u0432\u043E\u0435\u0433\u043E \u0440\u043E\u0434\u0430.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "laugh", "\u0441\u043C\u0435\u044F\u0442\u044C\u0441\u044F; \u0441\u043C\u0435\u0445", "[l\u0251\u02D0f]", "We laughed at our funny translation errors.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: laugh at.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "lazy", "\u043B\u0435\u043D\u0438\u0432\u044B\u0439", "[\u02C8le\u026A.zi]", "Even on lazy Sundays, review five cards.", "\u0421\u0440\u0430\u0432\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u0430\u044F: lazier.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "leader", "\u043B\u0438\u0434\u0435\u0440, \u0440\u0443\u043A\u043E\u0432\u043E\u0434\u0438\u0442\u0435\u043B\u044C", "[\u02C8li\u02D0.d\u0259r]", "A good leader listens before deciding.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 lead.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "A2", "level", "\u0443\u0440\u043E\u0432\u0435\u043D\u044C", "[\u02C8lev.\u0259l]", "Track your coverage at every level from A1 to C1.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "life", "\u0436\u0438\u0437\u043D\u044C", "[la\u026Af]", "Daily reading brings new words to life.", "\u041C\u043D. \u0447. \u2014 lives.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "list", "\u0441\u043F\u0438\u0441\u043E\u043A; \u043F\u0435\u0440\u0435\u0447\u0438\u0441\u043B\u044F\u0442\u044C", "[l\u026Ast]", "Import any plain word list as CSV.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "loud", "\u0433\u0440\u043E\u043C\u043A\u0438\u0439", "[la\u028Ad]", "Read aloud to train mouth and ear together.", "\u041D\u0430\u0440\u0435\u0447\u0438\u044F: loud / loudly.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "lucky", "\u0443\u0434\u0430\u0447\u043B\u0438\u0432\u044B\u0439, \u0432\u0435\u0437\u0443\u0447\u0438\u0439", "[\u02C8l\u028Ck.i]", "We were lucky to catch the early train.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 luck.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "machine", "\u043C\u0430\u0448\u0438\u043D\u0430, \u043C\u0435\u0445\u0430\u043D\u0438\u0437\u043C", "[m\u0259\u02C8\u0283i\u02D0n]", "A washing machine saves hours every week.", "\u041F\u0440\u043E\u0438\u0437\u043D\u043E\u0448\u0435\u043D\u0438\u0435 ch \u043A\u0430\u043A [\u0283].", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "A2", "magazine", "\u0436\u0443\u0440\u043D\u0430\u043B", "[\u02CCm\xE6\u0261.\u0259\u02C8zi\u02D0n]", "Skim a short magazine piece each morning.", "\u0423\u0434\u0430\u0440\u0435\u043D\u0438\u0435 \u043D\u0430 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u0441\u043B\u043E\u0433.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "main", "\u0433\u043B\u0430\u0432\u043D\u044B\u0439, \u043E\u0441\u043D\u043E\u0432\u043D\u043E\u0439", "[me\u026An]", "Focus on the main idea before small details.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 mainly.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "match", "\u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0442\u044C; \u043C\u0430\u0442\u0447; \u0441\u043F\u0438\u0447\u043A\u0430", "[m\xE6t\u0283]", "Match each English term with its meaning.", "\u041C\u043D. \u0447. \u2014 matches.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "meal", "\u043F\u0440\u0438\u0451\u043C \u043F\u0438\u0449\u0438", "[m\u026A\u0259l]", "Breakfast is my favorite meal of the day.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "medicine", "\u043B\u0435\u043A\u0430\u0440\u0441\u0442\u0432\u043E; \u043C\u0435\u0434\u0438\u0446\u0438\u043D\u0430", "[\u02C8med.s\u0259n]", "Take the medicine only as the doctor said.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "member", "\u0443\u0447\u0430\u0441\u0442\u043D\u0438\u043A, \u0447\u043B\u0435\u043D", "[\u02C8mem.b\u0259r]", "Every group member completed the sprint.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "mind", "\u0443\u043C; \u0432\u043E\u0437\u0440\u0430\u0436\u0430\u0442\u044C", "[ma\u026And]", "Keep the context in mind while translating.", "Do you mind + V-ing?", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "miss", "\u0441\u043A\u0443\u0447\u0430\u0442\u044C; \u043F\u0440\u043E\u043F\u0443\u0441\u043A\u0430\u0442\u044C", "[m\u026As]", "Do not miss your evening review session.", "Miss a bus / miss a friend.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "moment", "\u043C\u043E\u043C\u0435\u043D\u0442, \u043C\u0438\u0433", "[\u02C8m\u0259\u028A.m\u0259nt]", "Wait a moment and think before revealing.", "At the moment \u2014 \u043F\u0440\u044F\u043C\u043E \u0441\u0435\u0439\u0447\u0430\u0441.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "national", "\u043D\u0430\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u0439", "[\u02C8n\xE6\u0283.\u0259n.\u0259l]", "Visit the national history museum in autumn.", "\u041E\u0442 \u0441\u0443\u0449. nation.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "nearly", "\u043F\u043E\u0447\u0442\u0438, \u0435\u0434\u0432\u0430 \u043D\u0435", "[\u02C8n\u026A\u0259.li]", "I have nearly finished the whole A2 deck.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 almost.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "necessary", "\u043D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u044B\u0439", "[\u02C8nes.\u0259.s\u0259r.i]", "Note down only the necessary grammar tips.", "\u041E\u0434\u043D\u0430 c, \u0434\u0432\u0435 s!", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "nervous", "\u043D\u0435\u0440\u0432\u043D\u044B\u0439, \u0432\u043E\u043B\u043D\u0443\u044E\u0449\u0438\u0439\u0441\u044F", "[\u02C8n\u025C\u02D0.v\u0259s]", "Feeling nervous before speaking is completely normal.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: nervous about.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "news", "\u043D\u043E\u0432\u043E\u0441\u0442\u0438", "[nju\u02D0z]", "The news is easy to read with B1 vocabulary.", "\u0415\u0434\u0438\u043D\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0435 \u0447\u0438\u0441\u043B\u043E! (is, \u043D\u0435 are).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "A2", "normal", "\u043E\u0431\u044B\u0447\u043D\u044B\u0439, \u043D\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439", "[\u02C8n\u0254\u02D0.m\u0259l]", "Making typos in typing sprint is normal.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 normally.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "north", "\u0441\u0435\u0432\u0435\u0440", "[n\u0254\u02D0\u03B8]", "Cold wind came down from the north.", "In the north.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "A2", "note", "\u0437\u0430\u043C\u0435\u0442\u043A\u0430; \u0437\u0430\u043F\u0438\u0441\u043A\u0430", "[n\u0259\u028At]", "Write a short usage note on hard cards.", "Take notes \u2014 \u043A\u043E\u043D\u0441\u043F\u0435\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "number", "\u0447\u0438\u0441\u043B\u043E, \u043D\u043E\u043C\u0435\u0440", "[\u02C8n\u028Cm.b\u0259r]", "A large number of users prefer quiz mode.", "A number of + \u0433\u043B\u0430\u0433\u043E\u043B \u0432\u043E \u043C\u043D. \u0447.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "order", "\u043F\u043E\u0440\u044F\u0434\u043E\u043A; \u0437\u0430\u043A\u0430\u0437; \u0437\u0430\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C", "[\u02C8\u0254\u02D0.d\u0259r]", "Put the words into the right order.", "In order to \u2014 \u0434\u043B\u044F \u0442\u043E\u0433\u043E \u0447\u0442\u043E\u0431\u044B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "A2", "outside", "\u0441\u043D\u0430\u0440\u0443\u0436\u0438; \u043D\u0430 \u0443\u043B\u0438\u0446\u0435", "[\u02CCa\u028At\u02C8sa\u026Ad]", "Let us review cards outside in the sun.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 inside.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "own", "\u0441\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439; \u0432\u043B\u0430\u0434\u0435\u0442\u044C", "[\u0259\u028An]", "Add your own sentences to remember faster.", "On my own \u2014 \u0441\u0430\u043C\u043E\u0441\u0442\u043E\u044F\u0442\u0435\u043B\u044C\u043D\u043E.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "A2", "page", "\u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430", "[pe\u026Ad\u0292]", "Open page twenty-four of the catalog.", "On page...", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "A2", "pain", "\u0431\u043E\u043B\u044C", "[pe\u026An]", "Rest your eyes if you feel any pain.", "Painful \u2014 \u0431\u043E\u043B\u0435\u0437\u043D\u0435\u043D\u043D\u044B\u0439.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"]
];

// server/dal/catalog/enWordsB1B2.ts
var EN_WORDS_B1_B2 = [
  // ================= B1: 100 слов среднего уровня =================
  // Академическая и инженерная среда (25)
  ["en", "word", "B1", "resilient", "\u0443\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u044B\u0439, \u0433\u0438\u0431\u043A\u0438\u0439", "[r\u026A\u02C8z\u026Al.i.\u0259nt]", "Modern distributed systems must remain resilient under load.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: resilient to.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "prerequisite", "\u043F\u0440\u0435\u0434\u043F\u043E\u0441\u044B\u043B\u043A\u0430, \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0443\u0441\u043B\u043E\u0432\u0438\u0435", "[\u02CCpri\u02D0\u02C8rek.w\u026A.z\u026At]", "Linear algebra is a prerequisite for machine learning.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433\u0438: prerequisite for / to.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "approach", "\u043F\u043E\u0434\u0445\u043E\u0434; \u043F\u0440\u0438\u0431\u043B\u0438\u0436\u0430\u0442\u044C\u0441\u044F", "[\u0259\u02C8pr\u0259\u028At\u0283]", "A modular approach keeps code easy to read.", "\u0411\u0435\u0437 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 \u0432 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0438 \xAB\u043F\u0440\u0438\u0431\u043B\u0438\u0436\u0430\u0442\u044C\u0441\u044F \u043A\xBB.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "consistent", "\u043F\u043E\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u0441\u0442\u0430\u0431\u0438\u043B\u044C\u043D\u044B\u0439", "[k\u0259n\u02C8s\u026As.t\u0259nt]", "Consistent effort beats rare marathon sessions.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 inconsistent; \u0441\u0443\u0449. \u2014 consistency.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "efficient", "\u044D\u0444\u0444\u0435\u043A\u0442\u0438\u0432\u043D\u044B\u0439 (\u043F\u043E \u0440\u0435\u0441\u0443\u0440\u0441\u0430\u043C)", "[\u026A\u02C8f\u026A\u0283.\u0259nt]", "Indexing makes database queries far more efficient.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 effective (\u0434\u0435\u0439\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439).", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "effective", "\u0434\u0435\u0439\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439, \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0438\u0432\u043D\u044B\u0439", "[\u026A\u02C8fek.t\u026Av]", "Spaced repetition is an effective study method.", "\u041E \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F, \u0430 \u043D\u0435 \u043E \u0440\u0430\u0441\u0445\u043E\u0434\u0435 \u0440\u0435\u0441\u0443\u0440\u0441\u043E\u0432.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "maintain", "\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0442\u044C, \u043E\u0431\u0441\u043B\u0443\u0436\u0438\u0432\u0430\u0442\u044C", "[me\u026An\u02C8te\u026An]", "It is easier to maintain well-separated layers.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 maintenance.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "require", "\u0442\u0440\u0435\u0431\u043E\u0432\u0430\u0442\u044C", "[r\u026A\u02C8kwa\u026A\u0259r]", "Some endpoints require administrator privileges.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 requirement.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "challenge", "\u0441\u043B\u043E\u0436\u043D\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430, \u0432\u044B\u0437\u043E\u0432", "[\u02C8t\u0283\xE6l.\u026And\u0292]", "Pronunciation was her biggest challenge at first.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 challenging.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "benefit", "\u043F\u043E\u043B\u044C\u0437\u0430, \u043F\u0440\u0435\u0438\u043C\u0443\u0449\u0435\u0441\u0442\u0432\u043E", "[\u02C8ben.\u026A.f\u026At]", "One clear benefit of audio is better listening.", "\u0413\u043B\u0430\u0433\u043E\u043B: benefit from.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "estimate", "\u043E\u0446\u0435\u043D\u043A\u0430; \u043E\u0446\u0435\u043D\u0438\u0432\u0430\u0442\u044C", "[\u02C8es.t\u026A.me\u026At]", "Estimate how long each task will take.", "\u041A\u0430\u043A \u0441\u0443\u0449. \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F [\u02C8es.t\u026A.m\u0259t].", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "flexible", "\u0433\u0438\u0431\u043A\u0438\u0439", "[\u02C8flek.s\u0259.b\u0259l]", "A flexible plan adapts to your exam dates.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 inflexible; \u0441\u0443\u0449. \u2014 flexibility.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "handle", "\u0441\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C\u0441\u044F, \u043E\u0431\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u0442\u044C", "[\u02C8h\xE6n.d\u0259l]", "The server can handle concurrent WebSocket messages.", "Collocation: handle an error / request.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "accurate", "\u0442\u043E\u0447\u043D\u044B\u0439, \u0431\u0435\u0437\u043E\u0448\u0438\u0431\u043E\u0447\u043D\u044B\u0439", "[\u02C8\xE6k.j\u028A.r\u0259t]", "Your quiz score reflects accurate recall.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 accuracy; \u0430\u043D\u0442\u043E\u043D\u0438\u043C \u2014 inaccurate.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "relevant", "\u0443\u043C\u0435\u0441\u0442\u043D\u044B\u0439, \u043E\u0442\u043D\u043E\u0441\u044F\u0449\u0438\u0439\u0441\u044F \u043A \u0434\u0435\u043B\u0443", "[\u02C8rel.\u0259.v\u0259nt]", "Show only relevant cards for this lesson.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: relevant to; \u0430\u043D\u0442\u043E\u043D\u0438\u043C \u2014 irrelevant.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "significant", "\u0437\u043D\u0430\u0447\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u0432\u0430\u0436\u043D\u044B\u0439", "[s\u026A\u0261\u02C8n\u026Af.\u026A.k\u0259nt]", "There was a significant jump in weekly accuracy.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 significantly.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "encourage", "\u043F\u043E\u043E\u0449\u0440\u044F\u0442\u044C, \u0432\u043E\u043E\u0434\u0443\u0448\u0435\u0432\u043B\u044F\u0442\u044C", "[\u026An\u02C8k\u028Cr.\u026Ad\u0292]", "Streaks encourage learners to return every day.", "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F: encourage someone to do something.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "struggle", "\u0438\u0441\u043F\u044B\u0442\u044B\u0432\u0430\u0442\u044C \u0442\u0440\u0443\u0434\u043D\u043E\u0441\u0442\u0438, \u0431\u043E\u0440\u043E\u0442\u044C\u0441\u044F", "[\u02C8str\u028C\u0261.\u0259l]", "Many learners struggle with prepositions.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: struggle with / to do.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "gradually", "\u043F\u043E\u0441\u0442\u0435\u043F\u0435\u043D\u043D\u043E", "[\u02C8\u0261r\xE6d\u0292.u.\u0259.li]", "Your reading speed will gradually increase.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u043E\u0442 gradual.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "otherwise", "\u0438\u043D\u0430\u0447\u0435, \u0432 \u043F\u0440\u043E\u0442\u0438\u0432\u043D\u043E\u043C \u0441\u043B\u0443\u0447\u0430\u0435", "[\u02C8\u028C\xF0.\u0259.wa\u026Az]", "Back up the database; otherwise data may be lost.", "\u0421\u043E\u044E\u0437\u043D\u043E\u0435 \u043D\u0430\u0440\u0435\u0447\u0438\u0435 \u0432 \u0441\u043B\u043E\u0436\u043D\u044B\u0445 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u044F\u0445.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "achieve", "\u0434\u043E\u0441\u0442\u0438\u0433\u0430\u0442\u044C", "[\u0259\u02C8t\u0283i\u02D0v]", "She achieved C1 vocabulary within a year.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 achievement.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "affect", "\u0432\u043B\u0438\u044F\u0442\u044C, \u0432\u043E\u0437\u0434\u0435\u0439\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C", "[\u0259\u02C8fekt]", "Sleep directly affects memory consolidation.", "\u0413\u043B\u0430\u0433\u043E\u043B! \u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 effect (\u0441\u0443\u0449. \xAB\u044D\u0444\u0444\u0435\u043A\u0442\xBB).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "analyze", "\u0430\u043D\u0430\u043B\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8\xE6n.\u0259l.a\u026Az]", "Analyze which mistakes appear most often.", "\u0411\u0440\u0438\u0442.: analyse; \u0441\u0443\u0449. \u2014 analysis.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "apply", "\u043F\u0440\u0438\u043C\u0435\u043D\u044F\u0442\u044C; \u043F\u043E\u0434\u0430\u0432\u0430\u0442\u044C \u0437\u0430\u044F\u0432\u043A\u0443", "[\u0259\u02C8pla\u026A]", "Apply the rule inside your own sentences.", "Apply for a job / apply to a university.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "argument", "\u0434\u043E\u0432\u043E\u0434, \u0430\u0440\u0433\u0443\u043C\u0435\u043D\u0442; \u0441\u043F\u043E\u0440", "[\u02C8\u0251\u02D0.\u0261j\u028A.m\u0259nt]", "Support each argument with real evidence.", "\u0412 \u043F\u0440\u043E\u0433\u0440\u0430\u043C\u043C\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0438 \u2014 \u043F\u0430\u0440\u0430\u043C\u0435\u0442\u0440 \u0444\u0443\u043D\u043A\u0446\u0438\u0438.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  // Мышление, анализ и аргументация (25)
  ["en", "word", "B1", "assume", "\u043F\u0440\u0435\u0434\u043F\u043E\u043B\u0430\u0433\u0430\u0442\u044C, \u043F\u0440\u0438\u043D\u0438\u043C\u0430\u0442\u044C \u0437\u0430 \u0444\u0430\u043A\u0442", "[\u0259\u02C8sju\u02D0m]", "Never assume user input is already valid.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 assumption.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "attempt", "\u043F\u043E\u043F\u044B\u0442\u043A\u0430; \u043F\u044B\u0442\u0430\u0442\u044C\u0441\u044F", "[\u0259\u02C8tempt]", "Each attempt adjusts the SM-2 ease factor.", "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F: attempt to + V1.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "leisure", "\u0434\u043E\u0441\u0443\u0433, \u0441\u0432\u043E\u0431\u043E\u0434\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F", "[\u02C8le\u0292.\u0259r]", "Use your leisure wisely for short daily reviews.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435; \u0443\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u043E: leisure time.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "B1", "aware", "\u043E\u0441\u0432\u0435\u0434\u043E\u043C\u043B\u0451\u043D\u043D\u044B\u0439, \u043E\u0441\u043E\u0437\u043D\u0430\u044E\u0449\u0438\u0439", "[\u0259\u02C8we\u0259r]", "Be aware of false friends between languages.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: aware of; \u0441\u0443\u0449. \u2014 awareness.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "balance", "\u0431\u0430\u043B\u0430\u043D\u0441; \u0443\u0440\u0430\u0432\u043D\u043E\u0432\u0435\u0448\u0438\u0432\u0430\u0442\u044C", "[\u02C8b\xE6l.\u0259ns]", "Balance reading, listening, and active recall.", "Keep/strike a balance.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "B1", "behavior", "\u043F\u043E\u0432\u0435\u0434\u0435\u043D\u0438\u0435", "[b\u026A\u02C8he\u026A.vj\u0259r]", "Tests verify the expected behavior of services.", "\u0411\u0440\u0438\u0442.: behaviour.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "category", "\u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u044F", "[\u02C8k\xE6t.\u0259.\u0261ri]", "Filter cards by topic or grammar category.", "\u041C\u043D. \u0447. \u2014 categories.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "circumstance", "\u043E\u0431\u0441\u0442\u043E\u044F\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u043E", "[\u02C8s\u025C\u02D0.k\u0259m.st\xE6ns]", "Under normal circumstances, the query is instant.", "\u0427\u0430\u0441\u0442\u043E \u0432\u043E \u043C\u043D. \u0447. \u2014 circumstances.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "claim", "\u0443\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0442\u044C; \u0443\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0435", "[kle\u026Am]", "Check the author\u2019s claim against the source.", "Make a claim \u2014 \u0432\u044B\u0434\u0432\u0438\u043D\u0443\u0442\u044C \u0443\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "combine", "\u043E\u0431\u044A\u0435\u0434\u0438\u043D\u044F\u0442\u044C, \u0441\u043E\u0447\u0435\u0442\u0430\u0442\u044C", "[k\u0259m\u02C8ba\u026An]", "Combine flashcards with writing short summaries.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 combination.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "communicate", "\u043E\u0431\u0449\u0430\u0442\u044C\u0441\u044F, \u043F\u0435\u0440\u0435\u0434\u0430\u0432\u0430\u0442\u044C \u043C\u044B\u0441\u043B\u044C", "[k\u0259\u02C8mju\u02D0.n\u026A.ke\u026At]", "Clear structure helps communicate ideas faster.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 communication.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "concentrate", "\u0441\u043E\u0441\u0440\u0435\u0434\u043E\u0442\u043E\u0447\u0438\u0442\u044C\u0441\u044F", "[\u02C8k\u0252n.s\u0259n.tre\u026At]", "Silence helps me concentrate on difficult syntax.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: concentrate on.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "conclusion", "\u0432\u044B\u0432\u043E\u0434, \u0437\u0430\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435", "[k\u0259n\u02C8klu\u02D0.\u0292\u0259n]", "Draw a clear conclusion at the end of the paper.", "Reach/come to a conclusion.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "confirm", "\u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0442\u044C", "[k\u0259n\u02C8f\u025C\u02D0m]", "Confirm deletion before removing an account.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 confirmation.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "consequence", "\u043F\u043E\u0441\u043B\u0435\u0434\u0441\u0442\u0432\u0438\u0435", "[\u02C8k\u0252n.s\u026A.kw\u0259ns]", "Poor naming has a direct consequence on readability.", "As a consequence \u2014 \u0432 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "consider", "\u0440\u0430\u0441\u0441\u043C\u0430\u0442\u0440\u0438\u0432\u0430\u0442\u044C, \u0441\u0447\u0438\u0442\u0430\u0442\u044C", "[k\u0259n\u02C8s\u026Ad.\u0259r]", "Consider adding audio examples for each verb.", "\u041F\u043E\u0441\u043B\u0435 consider \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 (-ing).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "contain", "\u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C", "[k\u0259n\u02C8te\u026An]", "This module contains six hundred English cards.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 consist of.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "context", "\u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442", "[\u02C8k\u0252n.tekst]", "Words stick longer when learned in context.", "Out of context \u2014 \u0432\u044B\u0440\u0432\u0430\u043D\u043E \u0438\u0437 \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442\u0430.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "contribute", "\u0432\u043D\u043E\u0441\u0438\u0442\u044C \u0432\u043A\u043B\u0430\u0434", "[k\u0259n\u02C8tr\u026Ab.ju\u02D0t]", "Peer duels contribute to stronger motivation.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: contribute to + N / -ing.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "convenient", "\u0443\u0434\u043E\u0431\u043D\u044B\u0439 (\u043F\u043E \u0443\u0441\u043B\u043E\u0432\u0438\u044F\u043C)", "[k\u0259n\u02C8vi\u02D0.ni.\u0259nt]", "Batch import is convenient when starting out.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 comfortable (\u0444\u0438\u0437\u0438\u0447\u0435\u0441\u043A\u0438 \u0443\u0434\u043E\u0431\u043D\u044B\u0439).", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "B1", "convince", "\u0443\u0431\u0435\u0436\u0434\u0430\u0442\u044C", "[k\u0259n\u02C8v\u026Ans]", "Clear metrics convince reviewers of your work.", "Convince someone of something / to do something.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "curious", "\u043B\u044E\u0431\u043E\u043F\u044B\u0442\u043D\u044B\u0439", "[\u02C8kj\u028A\u0259.ri.\u0259s]", "Stay curious about the origin of idioms.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: curious about; \u0441\u0443\u0449. \u2014 curiosity.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "deadline", "\u043A\u0440\u0430\u0439\u043D\u0438\u0439 \u0441\u0440\u043E\u043A", "[\u02C8ded.la\u026An]", "We finished all tests before the deadline.", "Meet/miss a deadline.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "define", "\u043E\u043F\u0440\u0435\u0434\u0435\u043B\u044F\u0442\u044C, \u0434\u0430\u0432\u0430\u0442\u044C \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0435\u043D\u0438\u0435", "[d\u026A\u02C8fa\u026An]", "Define every interface before coding endpoints.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 definition.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "delay", "\u0437\u0430\u0434\u0435\u0440\u0436\u043A\u0430; \u043E\u0442\u043A\u043B\u0430\u0434\u044B\u0432\u0430\u0442\u044C", "[d\u026A\u02C8le\u026A]", "Network delay affected the live leaderboard.", "\u041F\u043E\u0441\u043B\u0435 delay \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 (-ing).", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  // Работа, технологии и коммуникация (25)
  ["en", "word", "B1", "deliver", "\u0434\u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C; \u0441\u0434\u0430\u0432\u0430\u0442\u044C \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442", "[d\u026A\u02C8l\u026Av.\u0259r]", "Teams deliver increments every two weeks.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 delivery.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "depend", "\u0437\u0430\u0432\u0438\u0441\u0435\u0442\u044C", "[d\u026A\u02C8pend]", "Review intervals depend on your confidence.", "\u0412\u0441\u0435\u0433\u0434\u0430 \u0441 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u043E\u043C on.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "deploy", "\u0440\u0430\u0437\u0432\u0451\u0440\u0442\u044B\u0432\u0430\u0442\u044C (\u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435)", "[d\u026A\u02C8pl\u0254\u026A]", "We deploy the container with Docker Compose.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 deployment.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "develop", "\u0440\u0430\u0437\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u0442\u044C, \u0440\u0430\u0437\u0432\u0438\u0432\u0430\u0442\u044C", "[d\u026A\u02C8vel.\u0259p]", "Develop daily speaking habits alongside reading.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 development.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "device", "\u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u043E", "[d\u026A\u02C8va\u026As]", "Progress syncs cleanly on every device.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 devise (\u0440\u0430\u0437\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u0442\u044C \u043F\u043B\u0430\u043D).", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "enable", "\u0434\u0430\u0432\u0430\u0442\u044C \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u044C, \u0432\u043A\u043B\u044E\u0447\u0430\u0442\u044C", "[\u026A\u02C8ne\u026A.b\u0259l]", "Enable strict mode to catch bugs early.", "Enable someone to do something.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "ensure", "\u0433\u0430\u0440\u0430\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u043E\u0431\u0435\u0441\u043F\u0435\u0447\u0438\u0432\u0430\u0442\u044C", "[\u026An\u02C8\u0283\u028A\u0259r]", "Unit tests ensure formulas stay accurate.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 insure (\u0441\u0442\u0440\u0430\u0445\u043E\u0432\u0430\u0442\u044C).", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "essential", "\u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439, \u043D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u044B\u0439", "[\u026A\u02C8sen.\u0283\u0259l]", "Active recall is essential for speaking fluency.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 vital / crucial.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "evidence", "\u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u043E, \u0441\u0432\u0438\u0434\u0435\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u043E", "[\u02C8ev.\u026A.d\u0259ns]", "Present objective evidence during defense.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435!", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "exceed", "\u043F\u0440\u0435\u0432\u044B\u0448\u0430\u0442\u044C", "[\u026Ak\u02C8si\u02D0d]", "Your bio cannot exceed four hundred characters.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 fall below.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "exception", "\u0438\u0441\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435", "[\u026Ak\u02C8sep.\u0283\u0259n]", "Every grammar rule has at least one exception.", "With the exception of \u2014 \u0437\u0430 \u0438\u0441\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435\u043C.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "expand", "\u0440\u0430\u0441\u0448\u0438\u0440\u044F\u0442\u044C(\u0441\u044F)", "[\u026Ak\u02C8sp\xE6nd]", "Expand your deck gradually by ten words a day.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 expansion.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "expect", "\u043E\u0436\u0438\u0434\u0430\u0442\u044C", "[\u026Ak\u02C8spekt]", "Reviewers expect clear separation of concerns.", "Expect someone to do something.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "feature", "\u0444\u0443\u043D\u043A\u0446\u0438\u044F, \u043E\u0441\u043E\u0431\u0435\u043D\u043D\u043E\u0441\u0442\u044C", "[\u02C8fi\u02D0.t\u0283\u0259r]", "Bulk import is the most requested feature.", "\u0412 IT \u2014 \u0444\u0443\u043D\u043A\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u0430\u044F \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u044C.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "feedback", "\u043E\u0431\u0440\u0430\u0442\u043D\u0430\u044F \u0441\u0432\u044F\u0437\u044C", "[\u02C8fi\u02D0d.b\xE6k]", "Instant feedback turns errors into lessons.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "fluent", "\u0431\u0435\u0433\u043B\u044B\u0439 (\u043E \u0440\u0435\u0447\u0438)", "[\u02C8flu\u02D0.\u0259nt]", "He became fluent after studying abroad.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: fluent in a language; \u0441\u0443\u0449. \u2014 fluency.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "focus", "\u0444\u043E\u043A\u0443\u0441; \u0441\u043E\u0441\u0440\u0435\u0434\u043E\u0442\u043E\u0447\u0438\u0432\u0430\u0442\u044C\u0441\u044F", "[\u02C8f\u0259\u028A.k\u0259s]", "Focus on weak items before the exam.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: focus on.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "frequent", "\u0447\u0430\u0441\u0442\u044B\u0439", "[\u02C8fri\u02D0.kw\u0259nt]", "Frequent short drills beat rare cramming.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 frequently.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "generate", "\u0433\u0435\u043D\u0435\u0440\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u0441\u043E\u0437\u0434\u0430\u0432\u0430\u0442\u044C", "[\u02C8d\u0292en.\u0259.re\u026At]", "The server can generate balanced quiz options.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 generation.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "identify", "\u0432\u044B\u044F\u0432\u043B\u044F\u0442\u044C, \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u044F\u0442\u044C", "[a\u026A\u02C8den.t\u026A.fa\u026A]", "Identify recurring grammar mistakes early.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 identification.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "ignore", "\u0438\u0433\u043D\u043E\u0440\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u026A\u0261\u02C8n\u0254\u02D0r]", "Do not ignore subtle stress differences.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 pay attention to.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "impact", "\u0432\u043B\u0438\u044F\u043D\u0438\u0435, \u0432\u043E\u0437\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435", "[\u02C8\u026Am.p\xE6kt]", "Design choices have a clear impact on usability.", "Have an impact on something.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "implement", "\u0440\u0435\u0430\u043B\u0438\u0437\u043E\u0432\u044B\u0432\u0430\u0442\u044C, \u0432\u043D\u0435\u0434\u0440\u044F\u0442\u044C", "[\u02C8\u026Am.pl\u026A.ment]", "Implement each business rule inside a service.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 implementation.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "indicate", "\u0443\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C, \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C", "[\u02C8\u026An.d\u026A.ke\u026At]", "Charts indicate steady weekly improvement.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 indication.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "issue", "\u043F\u0440\u043E\u0431\u043B\u0435\u043C\u0430, \u0432\u043E\u043F\u0440\u043E\u0441; \u0432\u044B\u043F\u0443\u0441\u043A", "[\u02C8\u026A\u0283.u\u02D0]", "Track every bug as a separate issue.", "Raise/resolve an issue.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  // Общество, опыт и качество (25)
  ["en", "word", "B1", "limit", "\u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u0438\u0435; \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0438\u0432\u0430\u0442\u044C", "[\u02C8l\u026Am.\u026At]", "Limit each new deck import to twenty cards.", "Reach/set a limit.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "measure", "\u0438\u0437\u043C\u0435\u0440\u044F\u0442\u044C; \u043C\u0435\u0440\u0430", "[\u02C8me\u0292.\u0259r]", "Measure accuracy across all five modes.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 measurement.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "method", "\u043C\u0435\u0442\u043E\u0434, \u0441\u043F\u043E\u0441\u043E\u0431", "[\u02C8me\u03B8.\u0259d]", "Choose the method that fits your memory.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 technique.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "notify", "\u0443\u0432\u0435\u0434\u043E\u043C\u043B\u044F\u0442\u044C", "[\u02C8n\u0259\u028A.t\u026A.fa\u026A]", "Notify friends when you open a duel room.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 notification.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "obvious", "\u043E\u0447\u0435\u0432\u0438\u0434\u043D\u044B\u0439", "[\u02C8\u0252b.vi.\u0259s]", "The difference becomes obvious after practice.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 obviously.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "opportunity", "\u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u044C, \u0448\u0430\u043D\u0441", "[\u02CC\u0252p.\u0259\u02C8tju\u02D0.n\u0259.ti]", "Every dialogue is an opportunity to practice.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 possibility (\u0432\u0435\u0440\u043E\u044F\u0442\u043D\u043E\u0441\u0442\u044C).", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "outcome", "\u0438\u0442\u043E\u0433, \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442", "[\u02C8a\u028At.k\u028Cm]", "Track the learning outcome every month.", "\u0411\u043E\u043B\u0435\u0435 \u0444\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u043E, \u0447\u0435\u043C result.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "overcome", "\u043F\u0440\u0435\u043E\u0434\u043E\u043B\u0435\u0432\u0430\u0442\u044C", "[\u02CC\u0259\u028A.v\u0259\u02C8k\u028Cm]", "Daily drills help overcome speaking anxiety.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B: overcome \u2013 overcame \u2013 overcome.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "participate", "\u0443\u0447\u0430\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C", "[p\u0251\u02D0\u02C8t\u026As.\u026A.pe\u026At]", "Participate in peer quizzes each week.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: participate in.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "pattern", "\u0448\u0430\u0431\u043B\u043E\u043D, \u0437\u0430\u043A\u043E\u043D\u043E\u043C\u0435\u0440\u043D\u043E\u0441\u0442\u044C", "[\u02C8p\xE6t.\u0259n]", "Notice the repeating pattern in irregular verbs.", "\u0412 \u041F\u041E \u2014 \u0430\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u043D\u044B\u0439 \u043F\u0430\u0442\u0442\u0435\u0440\u043D.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "perform", "\u0432\u044B\u043F\u043E\u043B\u043D\u044F\u0442\u044C; \u0432\u044B\u0441\u0442\u0443\u043F\u0430\u0442\u044C", "[p\u0259\u02C8f\u0254\u02D0m]", "Indexes help queries perform reliably.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 performance.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "permission", "\u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0438\u0435", "[p\u0259\u02C8m\u026A\u0283.\u0259n]", "Admin endpoints check role permission first.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "predict", "\u043F\u0440\u0435\u0434\u0441\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C, \u043F\u0440\u043E\u0433\u043D\u043E\u0437\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[pr\u026A\u02C8d\u026Akt]", "The algorithm predicts the ideal review day.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 prediction.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "prevent", "\u043F\u0440\u0435\u0434\u043E\u0442\u0432\u0440\u0430\u0449\u0430\u0442\u044C", "[pr\u026A\u02C8vent]", "Prepared statements prevent SQL injection.", "Prevent someone from doing something.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "primary", "\u043E\u0441\u043D\u043E\u0432\u043D\u043E\u0439, \u043F\u0435\u0440\u0432\u0438\u0447\u043D\u044B\u0439", "[\u02C8pra\u026A.m\u0259r.i]", "English is the primary catalog language.", "\u0412 \u0411\u0414 \u2014 primary key.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "process", "\u043F\u0440\u043E\u0446\u0435\u0441\u0441; \u043E\u0431\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u0442\u044C", "[\u02C8pr\u0259\u028A.ses]", "Batching makes the import process smoother.", "\u0412 IT \u2014 \u043F\u0440\u043E\u0446\u0435\u0441\u0441 \u041E\u0421.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "progress", "\u043F\u0440\u043E\u0433\u0440\u0435\u0441\u0441; \u043F\u0440\u043E\u0434\u0432\u0438\u0433\u0430\u0442\u044C\u0441\u044F", "[\u02C8pr\u0259\u028A.\u0261res]", "Celebrate measurable progress every week.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 (make progress).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "publish", "\u043F\u0443\u0431\u043B\u0438\u043A\u043E\u0432\u0430\u0442\u044C", "[\u02C8p\u028Cb.l\u026A\u0283]", "Publish clear documentation with your repository.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 publication.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "range", "\u0434\u0438\u0430\u043F\u0430\u0437\u043E\u043D; \u0432\u0430\u0440\u044C\u0438\u0440\u043E\u0432\u0430\u0442\u044C\u0441\u044F", "[re\u026And\u0292]", "Cards range from beginner A1 to advanced C1.", "A wide range of \u2014 \u0448\u0438\u0440\u043E\u043A\u0438\u0439 \u0441\u043F\u0435\u043A\u0442\u0440.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "recognize", "\u0443\u0437\u043D\u0430\u0432\u0430\u0442\u044C, \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u0442\u044C", "[\u02C8rek.\u0259\u0261.na\u026Az]", "I recognize words faster than I recall them.", "\u0411\u0440\u0438\u0442.: recognise; \u0441\u0443\u0449. \u2014 recognition.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "recommend", "\u0440\u0435\u043A\u043E\u043C\u0435\u043D\u0434\u043E\u0432\u0430\u0442\u044C", "[\u02CCrek.\u0259\u02C8mend]", "I recommend reviewing due cards each morning.", "\u041F\u043E\u0441\u043B\u0435 recommend \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F -ing \u0438\u043B\u0438 that + S + V1.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "reduce", "\u0441\u043E\u043A\u0440\u0430\u0449\u0430\u0442\u044C, \u0443\u043C\u0435\u043D\u044C\u0448\u0430\u0442\u044C", "[r\u026A\u02C8dju\u02D0s]", "Pagination helps reduce DOM rendering cost.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 reduction.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "replace", "\u0437\u0430\u043C\u0435\u043D\u044F\u0442\u044C", "[r\u026A\u02C8ple\u026As]", "Replace hard-coded lists with database tables.", "Replace A with B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "resource", "\u0440\u0435\u0441\u0443\u0440\u0441", "[r\u026A\u02C8z\u0254\u02D0s]", "Treat reading articles as a vocabulary resource.", "Human/learning resources.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "skill", "\u043D\u0430\u0432\u044B\u043A, \u0443\u043C\u0435\u043D\u0438\u0435", "[sk\u026Al]", "Listening is a trainable skill, not luck.", "Soft/hard skills.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  // ================= B2: 100 слов уровня Upper-Intermediate =================
  // Инженерия, архитектура и аналитика (25)
  ["en", "word", "B2", "inevitable", "\u043D\u0435\u0438\u0437\u0431\u0435\u0436\u043D\u044B\u0439", "[\u026An\u02C8ev.\u026A.t\u0259.b\u0259l]", "Architectural refactoring became inevitable as traffic grew.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 inevitably.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "streamline", "\u043E\u043F\u0442\u0438\u043C\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u0443\u043F\u0440\u043E\u0449\u0430\u0442\u044C", "[\u02C8stri\u02D0m.la\u026An]", "Automated pipelines streamline continuous deployment.", "\u041F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B: streamlined.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "ambiguous", "\u0434\u0432\u0443\u0441\u043C\u044B\u0441\u043B\u0435\u043D\u043D\u044B\u0439, \u043D\u0435\u044F\u0441\u043D\u044B\u0439", "[\xE6m\u02C8b\u026A\u0261.ju.\u0259s]", "Avoid ambiguous wording in technical specifications.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 ambiguity.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "comprehensive", "\u0438\u0441\u0447\u0435\u0440\u043F\u044B\u0432\u0430\u044E\u0449\u0438\u0439, \u0432\u0441\u0435\u0441\u0442\u043E\u0440\u043E\u043D\u043D\u0438\u0439", "[\u02CCk\u0252m.pr\u026A\u02C8hen.s\u026Av]", "Write a comprehensive summary for the defense.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 comprehensible (\u043F\u043E\u043D\u044F\u0442\u043D\u044B\u0439).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "coherent", "\u0441\u0432\u044F\u0437\u043D\u044B\u0439, \u043B\u043E\u0433\u0438\u0447\u043D\u044B\u0439", "[k\u0259\u028A\u02C8h\u026A\u0259.r\u0259nt]", "Present a coherent explanation of every layer.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 incoherent; \u0441\u0443\u0449. \u2014 coherence.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "feasible", "\u043E\u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u043C\u044B\u0439, \u0432\u044B\u043F\u043E\u043B\u043D\u0438\u043C\u044B\u0439", "[\u02C8fi\u02D0.z\u0259.b\u0259l]", "Delivering all modules this semester is feasible.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 feasibility.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "concise", "\u043B\u0430\u043A\u043E\u043D\u0438\u0447\u043D\u044B\u0439, \u043A\u0440\u0430\u0442\u043A\u0438\u0439 \u0438 \u0442\u043E\u0447\u043D\u044B\u0439", "[k\u0259n\u02C8sa\u026As]", "Keep commit messages clear and concise.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 succinct; \u0430\u043D\u0442\u043E\u043D\u0438\u043C \u2014 verbose.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "negligible", "\u043F\u0440\u0435\u043D\u0435\u0431\u0440\u0435\u0436\u0438\u043C\u043E \u043C\u0430\u043B\u044B\u0439", "[\u02C8ne\u0261.l\u026A.d\u0292\u0259.b\u0259l]", "The latency overhead is negligible in local tests.", "\u0427\u0430\u0441\u0442\u043E \u0432 \u043E\u0442\u0447\u0451\u0442\u0430\u0445 \u0438 \u0431\u0435\u043D\u0447\u043C\u0430\u0440\u043A\u0430\u0445.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "redundant", "\u0438\u0437\u0431\u044B\u0442\u043E\u0447\u043D\u044B\u0439, \u0434\u0443\u0431\u043B\u0438\u0440\u0443\u044E\u0449\u0438\u0439", "[r\u026A\u02C8d\u028Cn.d\u0259nt]", "Remove redundant checks once input is validated.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 redundancy.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "scalable", "\u043C\u0430\u0441\u0448\u0442\u0430\u0431\u0438\u0440\u0443\u0435\u043C\u044B\u0439", "[\u02C8ske\u026A.l\u0259.b\u0259l]", "Decoupled services make the platform scalable.", "\u0413\u043B\u0430\u0433\u043E\u043B \u2014 scale; \u0441\u0443\u0449. \u2014 scalability.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "mitigate", "\u0441\u043C\u044F\u0433\u0447\u0430\u0442\u044C, \u0441\u043D\u0438\u0436\u0430\u0442\u044C (\u0440\u0438\u0441\u043A)", "[\u02C8m\u026At.\u026A.\u0261e\u026At]", "Strict validation helps mitigate injection attacks.", "Collocation: mitigate risk.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "retain", "\u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0442\u044C, \u0443\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0442\u044C \u0432 \u043F\u0430\u043C\u044F\u0442\u0438", "[r\u026A\u02C8te\u026An]", "Active recall helps learners retain vocabulary longer.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 retention.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "articulate", "\u0447\u0451\u0442\u043A\u043E \u0444\u043E\u0440\u043C\u0443\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C; \u0432\u043D\u044F\u0442\u043D\u044B\u0439", "[\u0251\u02D0\u02C8t\u026Ak.j\u028A.le\u026At]", "She can articulate complex ideas clearly.", "\u041A\u0430\u043A \u043F\u0440\u0438\u043B\u0430\u0433. \u2014 [\u0251\u02D0\u02C8t\u026Ak.j\u028A.l\u0259t].", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "trade-off", "\u043A\u043E\u043C\u043F\u0440\u043E\u043C\u0438\u0441\u0441 (\u043C\u0435\u0436\u0434\u0443 \u043F\u043B\u044E\u0441\u0430\u043C\u0438 \u0438 \u043C\u0438\u043D\u0443\u0441\u0430\u043C\u0438)", "[\u02C8tre\u026Ad.\u0252f]", "Choosing SQLite involves a trade-off on concurrency.", "\u0427\u0430\u0441\u0442\u043E: a trade-off between A and B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "leverage", "\u044D\u0444\u0444\u0435\u043A\u0442\u0438\u0432\u043D\u043E \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C, \u043E\u043F\u0438\u0440\u0430\u0442\u044C\u0441\u044F \u043D\u0430", "[\u02C8li\u02D0.v\u0259r.\u026Ad\u0292]", "Leverage existing browser APIs for speech synthesis.", "\u0414\u0435\u043B\u043E\u0432\u0430\u044F \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u043D\u0430\u044F \u043B\u0435\u043A\u0441\u0438\u043A\u0430.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "nuance", "\u043E\u0442\u0442\u0435\u043D\u043E\u043A \u0441\u043C\u044B\u0441\u043B\u0430, \u0442\u043E\u043D\u043A\u043E\u0441\u0442\u044C", "[\u02C8nju\u02D0.\u0251\u02D0ns]", "Reading literature reveals subtle nuances of tone.", "\u041C\u043D. \u0447. \u2014 nuances.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "versatile", "\u0443\u043D\u0438\u0432\u0435\u0440\u0441\u0430\u043B\u044C\u043D\u044B\u0439, \u0440\u0430\u0437\u043D\u043E\u0441\u0442\u043E\u0440\u043E\u043D\u043D\u0438\u0439", "[\u02C8v\u025C\u02D0.s\u0259.ta\u026Al]", "TypeScript is versatile for both server and client.", "\u041E \u043B\u044E\u0434\u044F\u0445, \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u0430\u0445 \u0438 \u0442\u0435\u0445\u043D\u043E\u043B\u043E\u0433\u0438\u044F\u0445.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "threshold", "\u043F\u043E\u0440\u043E\u0433, \u043F\u0440\u0435\u0434\u0435\u043B", "[\u02C8\u03B8re\u0283.h\u0259\u028Ald]", "Set a review threshold to focus on weak cards.", "Collocation: cross/reach a threshold.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "subsequent", "\u043F\u043E\u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439", "[\u02C8s\u028Cb.s\u026A.kw\u0259nt]", "Subsequent reviews use a longer interval.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 subsequently.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "ephemeral", "\u043C\u0438\u043C\u043E\u043B\u0451\u0442\u043D\u044B\u0439, \u043A\u0440\u0430\u0442\u043A\u043E\u0432\u0440\u0435\u043C\u0435\u043D\u043D\u044B\u0439", "[\u026A\u02C8fem.\u0259r.\u0259l]", "Session tokens in memory are ephemeral.", "\u041A\u043D\u0438\u0436\u043D\u0430\u044F \u0438 IT-\u043B\u0435\u043A\u0441\u0438\u043A\u0430 (ephemeral storage).", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "abstract", "\u0430\u0431\u0441\u0442\u0440\u0430\u043A\u0442\u043D\u044B\u0439; \u0440\u0435\u0437\u044E\u043C\u0435", "[\u02C8\xE6b.str\xE6kt]", "Abstract shared logic into reusable modules.", "\u0412 \u043D\u0430\u0443\u043A\u0435 \u2014 \u0430\u043D\u043D\u043E\u0442\u0430\u0446\u0438\u044F \u0441\u0442\u0430\u0442\u044C\u0438.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "accelerate", "\u0443\u0441\u043A\u043E\u0440\u044F\u0442\u044C", "[\u0259k\u02C8sel.\u0259.re\u026At]", "Clear examples accelerate vocabulary acquisition.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 acceleration.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "accessible", "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0439, \u043F\u043E\u043D\u044F\u0442\u043D\u044B\u0439", "[\u0259k\u02C8ses.\u0259.b\u0259l]", "Keep error messages clear and accessible.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 accessibility.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "accountable", "\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439, \u043F\u043E\u0434\u043E\u0442\u0447\u0451\u0442\u043D\u044B\u0439", "[\u0259\u02C8ka\u028An.t\u0259.b\u0259l]", "Each layer stays accountable for one task.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: accountable for.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "acquisition", "\u043F\u0440\u0438\u043E\u0431\u0440\u0435\u0442\u0435\u043D\u0438\u0435, \u0443\u0441\u0432\u043E\u0435\u043D\u0438\u0435", "[\u02CC\xE6k.w\u026A\u02C8z\u026A\u0283.\u0259n]", "Language acquisition thrives on meaningful input.", "Collocation: vocabulary acquisition.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  // Научное письмо и критическое мышление (25)
  ["en", "word", "B2", "adequate", "\u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u044B\u0439, \u0441\u043E\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439", "[\u02C8\xE6d.\u026A.kw\u0259t]", "Ensure adequate test coverage before release.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 inadequate.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "advocate", "\u0441\u0442\u043E\u0440\u043E\u043D\u043D\u0438\u043A; \u043E\u0442\u0441\u0442\u0430\u0438\u0432\u0430\u0442\u044C", "[\u02C8\xE6d.v\u0259.ke\u026At]", "He advocates clean modular architecture.", "\u041A\u0430\u043A \u0441\u0443\u0449. \u2014 [\u02C8\xE6d.v\u0259.k\u0259t].", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "allocate", "\u0440\u0430\u0441\u043F\u0440\u0435\u0434\u0435\u043B\u044F\u0442\u044C, \u0432\u044B\u0434\u0435\u043B\u044F\u0442\u044C", "[\u02C8\xE6l.\u0259.ke\u026At]", "Allocate twenty minutes daily to grammar drills.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 allocation.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "amend", "\u0432\u043D\u043E\u0441\u0438\u0442\u044C \u043F\u043E\u043F\u0440\u0430\u0432\u043A\u0438, \u0438\u0441\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C", "[\u0259\u02C8mend]", "Amend the documentation after changing the API.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 amendment.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "apparent", "\u043E\u0447\u0435\u0432\u0438\u0434\u043D\u044B\u0439, \u0432\u0438\u0434\u0438\u043C\u044B\u0439", "[\u0259\u02C8p\xE6r.\u0259nt]", "The speedup became apparent on larger tables.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 apparently (\xAB\u043F\u043E-\u0432\u0438\u0434\u0438\u043C\u043E\u043C\u0443\xBB).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "arbitrary", "\u043F\u0440\u043E\u0438\u0437\u0432\u043E\u043B\u044C\u043D\u044B\u0439, \u0441\u043B\u0443\u0447\u0430\u0439\u043D\u044B\u0439", "[\u02C8\u0251\u02D0.b\u026A.tr\u0259r.i]", "Avoid arbitrary magic numbers inside algorithms.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 arbitrarily.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "assess", "\u043E\u0446\u0435\u043D\u0438\u0432\u0430\u0442\u044C (\u043A\u0430\u0447\u0435\u0441\u0442\u0432\u043E/\u0443\u0440\u043E\u0432\u0435\u043D\u044C)", "[\u0259\u02C8ses]", "Assess your mastery before advancing to C1.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 assessment.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "benchmark", "\u044D\u0442\u0430\u043B\u043E\u043D, \u043A\u043E\u043D\u0442\u0440\u043E\u043B\u044C\u043D\u044B\u0439 \u0437\u0430\u043C\u0435\u0440", "[\u02C8bent\u0283.m\u0251\u02D0k]", "Run a benchmark after adding the database index.", "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0438 \u043A\u0430\u043A \u0433\u043B\u0430\u0433\u043E\u043B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "bias", "\u043F\u0440\u0435\u0434\u0432\u0437\u044F\u0442\u043E\u0441\u0442\u044C, \u0441\u043C\u0435\u0449\u0435\u043D\u0438\u0435", "[\u02C8ba\u026A.\u0259s]", "Reduce selection bias when sampling questions.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 biased / unbiased.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "bottleneck", "\u0443\u0437\u043A\u043E\u0435 \u043C\u0435\u0441\u0442\u043E (\u0432 \u0441\u0438\u0441\u0442\u0435\u043C\u0435)", "[\u02C8b\u0252t.\u0259l.nek]", "Synchronous hashing used to be a bottleneck.", "\u0427\u0430\u0441\u0442\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D \u0432 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u0438.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "clarify", "\u043F\u0440\u043E\u044F\u0441\u043D\u044F\u0442\u044C, \u0443\u0442\u043E\u0447\u043D\u044F\u0442\u044C", "[\u02C8kl\xE6r.\u026A.fa\u026A]", "Clarify edge cases before writing migrations.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 clarification.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "compatible", "\u0441\u043E\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u044B\u0439", "[k\u0259m\u02C8p\xE6t.\u0259.b\u0259l]", "New migrations stay compatible with older rows.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: compatible with.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "compile", "\u043A\u043E\u043C\u043F\u0438\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C; \u0441\u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C", "[k\u0259m\u02C8pa\u026Al]", "Compile the server bundle for production.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 compilation.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "compelling", "\u0443\u0431\u0435\u0434\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u0437\u0430\u0445\u0432\u0430\u0442\u044B\u0432\u0430\u044E\u0449\u0438\u0439", "[k\u0259m\u02C8pel.\u026A\u014B]", "Present compelling data at the thesis defense.", "Collocation: compelling argument.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "complexity", "\u0441\u043B\u043E\u0436\u043D\u043E\u0441\u0442\u044C", "[k\u0259m\u02C8plek.s\u0259.ti]", "Lower complexity by splitting large files.", "\u0412 \u0430\u043B\u0433\u043E\u0440\u0438\u0442\u043C\u0430\u0445 \u2014 time/space complexity.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "compromise", "\u043A\u043E\u043C\u043F\u0440\u043E\u043C\u0438\u0441\u0441; \u0438\u0434\u0442\u0438 \u043D\u0430 \u0443\u0441\u0442\u0443\u043F\u043A\u0438", "[\u02C8k\u0252m.pr\u0259.ma\u026Az]", "Never compromise security for convenience.", "Reach a compromise.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "constraint", "\u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u0438\u0435, \u0440\u0430\u043C\u043A\u0438", "[k\u0259n\u02C8stre\u026Ant]", "Unique constraints prevent duplicate catalog rows.", "\u0412 SQL \u2014 CHECK / UNIQUE constraint.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "controversial", "\u0441\u043F\u043E\u0440\u043D\u044B\u0439, \u043D\u0435\u043E\u0434\u043D\u043E\u0437\u043D\u0430\u0447\u043D\u044B\u0439", "[\u02CCk\u0252n.tr\u0259\u02C8v\u025C\u02D0.\u0283\u0259l]", "Grammar rules on split infinitives are controversial.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 controversy.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "correlation", "\u043A\u043E\u0440\u0440\u0435\u043B\u044F\u0446\u0438\u044F, \u0432\u0437\u0430\u0438\u043C\u043E\u0441\u0432\u044F\u0437\u044C", "[\u02CCk\u0252r.\u0259\u02C8le\u026A.\u0283\u0259n]", "There is a strong correlation between streaks and accuracy.", "Correlation does not imply causation.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "criterion", "\u043A\u0440\u0438\u0442\u0435\u0440\u0438\u0439", "[kra\u026A\u02C8t\u026A\u0259.ri.\u0259n]", "Latency is an important quality criterion.", "\u041C\u043D. \u0447. \u2014 criteria (\u0433\u0440\u0435\u0447. \u0444\u043E\u0440\u043C\u0430!).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "crucial", "\u0440\u0435\u0448\u0430\u044E\u0449\u0438\u0439, \u043A\u0440\u0438\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u0432\u0430\u0436\u043D\u044B\u0439", "[\u02C8kru\u02D0.\u0283\u0259l]", "Input sanitization is crucial for public APIs.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 vital / essential.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "dedicate", "\u043F\u043E\u0441\u0432\u044F\u0449\u0430\u0442\u044C", "[\u02C8ded.\u026A.ke\u026At]", "Dedicate fifteen quiet minutes to active recall.", "Dedicate time to + N / -ing.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "delegate", "\u0434\u0435\u043B\u0435\u0433\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u043F\u0435\u0440\u0435\u0434\u0430\u0432\u0430\u0442\u044C", "[\u02C8del.\u026A.\u0261e\u026At]", "Routes delegate all business logic to services.", "\u041A\u0430\u043A \u0441\u0443\u0449. \u2014 [\u02C8del.\u026A.\u0261\u0259t].", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "demonstrate", "\u0434\u0435\u043C\u043E\u043D\u0441\u0442\u0440\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u0434\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C", "[\u02C8dem.\u0259n.stre\u026At]", "Live tests demonstrate real-time sync.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 demonstration.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "derive", "\u0432\u044B\u0432\u043E\u0434\u0438\u0442\u044C, \u043F\u043E\u043B\u0443\u0447\u0430\u0442\u044C \u0438\u0437", "[d\u026A\u02C8ra\u026Av]", "The formula derives the next review interval.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: derive from.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  // Бизнес, процессы и системное мышление (25)
  ["en", "word", "B2", "diminish", "\u0443\u043C\u0435\u043D\u044C\u0448\u0430\u0442\u044C(\u0441\u044F), \u043E\u0441\u043B\u0430\u0431\u0435\u0432\u0430\u0442\u044C", "[d\u026A\u02C8m\u026An.\u026A\u0283]", "Retention diminishes without spaced review.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 decline / decrease.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "distinct", "\u043E\u0442\u0447\u0451\u0442\u043B\u0438\u0432\u044B\u0439, \u0440\u0430\u0437\u043B\u0438\u0447\u043D\u044B\u0439", "[d\u026A\u02C8st\u026A\u014Bkt]", "Keep client and server types distinct.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 distinction.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "draft", "\u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A; \u0441\u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C \u043F\u0440\u043E\u0435\u043A\u0442", "[dr\u0251\u02D0ft]", "Write a rough draft before polishing style.", "\u0422\u0430\u043A\u0436\u0435 \u2014 \xAB\u0441\u043A\u0432\u043E\u0437\u043D\u044F\u043A\xBB.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "elaborate", "\u043F\u043E\u0434\u0440\u043E\u0431\u043D\u043E \u043F\u043E\u044F\u0441\u043D\u044F\u0442\u044C; \u0441\u043B\u043E\u0436\u043D\u044B\u0439", "[\u026A\u02C8l\xE6b.\u0259.re\u026At]", "Could you elaborate on the SM-2 algorithm?", "\u041A\u0430\u043A \u043F\u0440\u0438\u043B\u0430\u0433. \u2014 [\u026A\u02C8l\xE6b.\u0259r.\u0259t].", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "eliminate", "\u0443\u0441\u0442\u0440\u0430\u043D\u044F\u0442\u044C, \u0438\u0441\u043A\u043B\u044E\u0447\u0430\u0442\u044C", "[\u026A\u02C8l\u026Am.\u026A.ne\u026At]", "Tests eliminate regressions after refactoring.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 elimination.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "emphasize", "\u043F\u043E\u0434\u0447\u0451\u0440\u043A\u0438\u0432\u0430\u0442\u044C, \u0430\u043A\u0446\u0435\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8em.f\u0259.sa\u026Az]", "Emphasize clarity over clever shortcuts.", "\u0411\u0440\u0438\u0442.: emphasise; \u0441\u0443\u0449. \u2014 emphasis.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "enforce", "\u043F\u0440\u0438\u043D\u0443\u0434\u0438\u0442\u0435\u043B\u044C\u043D\u043E \u043E\u0431\u0435\u0441\u043F\u0435\u0447\u0438\u0432\u0430\u0442\u044C", "[\u026An\u02C8f\u0254\u02D0s]", "Foreign keys enforce referential integrity.", "Enforce a rule / policy.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "enhance", "\u0443\u0441\u0438\u043B\u0438\u0432\u0430\u0442\u044C, \u043F\u043E\u0432\u044B\u0448\u0430\u0442\u044C \u043A\u0430\u0447\u0435\u0441\u0442\u0432\u043E", "[\u026An\u02C8h\u0251\u02D0ns]", "The Kyoto palette enhances reading comfort.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 enhancement.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "evaluate", "\u043E\u0446\u0435\u043D\u0438\u0432\u0430\u0442\u044C (\u0433\u043B\u0443\u0431\u043E\u043A\u043E)", "[\u026A\u02C8v\xE6l.ju.e\u026At]", "Evaluate trade-offs between SQLite and Postgres.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 evaluation.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "explicit", "\u044F\u0432\u043D\u044B\u0439, \u0447\u0451\u0442\u043A\u043E \u0432\u044B\u0440\u0430\u0436\u0435\u043D\u043D\u044B\u0439", "[\u026Ak\u02C8spl\u026As.\u026At]", "Write explicit error messages for every failure.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 implicit.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "facilitate", "\u043E\u0431\u043B\u0435\u0433\u0447\u0430\u0442\u044C, \u0441\u043F\u043E\u0441\u043E\u0431\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C", "[f\u0259\u02C8s\u026Al.\u026A.te\u026At]", "Clear navigation facilitates fast onboarding.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 facilitation.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "flaw", "\u043D\u0435\u0434\u043E\u0441\u0442\u0430\u0442\u043E\u043A, \u0438\u0437\u044A\u044F\u043D", "[fl\u0254\u02D0]", "Code review caught a subtle security flaw.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 flawed / flawless.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "framework", "\u0444\u0440\u0435\u0439\u043C\u0432\u043E\u0440\u043A, \u043E\u0441\u043D\u043E\u0432\u0430, \u043A\u0430\u0440\u043A\u0430\u0441", "[\u02C8fre\u026Am.w\u025C\u02D0k]", "React acts as the UI framework for the SPA.", "\u0422\u0430\u043A\u0436\u0435 \u2014 \u043C\u0435\u0442\u043E\u0434\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u043E\u0441\u043D\u043E\u0432\u0430.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "genuine", "\u043F\u043E\u0434\u043B\u0438\u043D\u043D\u044B\u0439, \u0438\u0441\u043A\u0440\u0435\u043D\u043D\u0438\u0439", "[\u02C8d\u0292en.ju.\u026An]", "Genuine curiosity speeds up learning.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 genuinely.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "hierarchy", "\u0438\u0435\u0440\u0430\u0440\u0445\u0438\u044F", "[\u02C8ha\u026A\u0259.r\u0251\u02D0.ki]", "Strong typographic hierarchy improves scanning.", "\u041C\u043D. \u0447. \u2014 hierarchies.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "hypothesis", "\u0433\u0438\u043F\u043E\u0442\u0435\u0437\u0430", "[ha\u026A\u02C8p\u0252\u03B8.\u0259.s\u026As]", "Test the hypothesis with controlled metrics.", "\u041C\u043D. \u0447. \u2014 hypotheses.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "implicit", "\u043F\u043E\u0434\u0440\u0430\u0437\u0443\u043C\u0435\u0432\u0430\u0435\u043C\u044B\u0439, \u043D\u0435\u044F\u0432\u043D\u044B\u0439", "[\u026Am\u02C8pl\u026As.\u026At]", "Avoid implicit state mutations in UI components.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 explicit.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "incentive", "\u0441\u0442\u0438\u043C\u0443\u043B, \u043C\u043E\u0442\u0438\u0432\u0430\u0446\u0438\u044F", "[\u026An\u02C8sen.t\u026Av]", "Combo XP provides a gentle incentive to practice.", "Provide/create an incentive.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "incorporate", "\u0432\u043A\u043B\u044E\u0447\u0430\u0442\u044C \u0432 \u0441\u043E\u0441\u0442\u0430\u0432, \u0432\u0441\u0442\u0440\u0430\u0438\u0432\u0430\u0442\u044C", "[\u026An\u02C8k\u0254\u02D0.p\u0259r.e\u026At]", "Incorporate user feedback into the next release.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 incorporation.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "infrastructure", "\u0438\u043D\u0444\u0440\u0430\u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0430", "[\u02C8\u026An.fr\u0259\u02CCstr\u028Ck.t\u0283\u0259r]", "Docker keeps local infrastructure reproducible.", "IT-\u0438\u043D\u0444\u0440\u0430\u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0430, \u043E\u0431\u043B\u0430\u043A\u043E.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "insight", "\u043F\u043E\u043D\u0438\u043C\u0430\u043D\u0438\u0435, \u043F\u0440\u043E\u043D\u0438\u0446\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0432\u044B\u0432\u043E\u0434", "[\u02C8\u026An.sa\u026At]", "Statistics offer insight into weak areas.", "Gain insight into something.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "integrate", "\u0438\u043D\u0442\u0435\u0433\u0440\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u043E\u0431\u044A\u0435\u0434\u0438\u043D\u044F\u0442\u044C", "[\u02C8\u026An.t\u026A.\u0261re\u026At]", "Integrate WebSocket rooms with REST auth.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 integration.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "integrity", "\u0446\u0435\u043B\u043E\u0441\u0442\u043D\u043E\u0441\u0442\u044C; \u0447\u0435\u0441\u0442\u043D\u043E\u0441\u0442\u044C", "[\u026An\u02C8te\u0261.r\u0259.ti]", "Transactions protect database integrity.", "Data integrity \u2014 \u0446\u0435\u043B\u043E\u0441\u0442\u043D\u043E\u0441\u0442\u044C \u0434\u0430\u043D\u043D\u044B\u0445.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "interpret", "\u0438\u043D\u0442\u0435\u0440\u043F\u0440\u0435\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u0442\u0440\u0430\u043A\u0442\u043E\u0432\u0430\u0442\u044C", "[\u026An\u02C8t\u025C\u02D0.pr\u026At]", "Interpret accuracy trends across multiple weeks.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 interpretation.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "justify", "\u043E\u0431\u043E\u0441\u043D\u043E\u0432\u044B\u0432\u0430\u0442\u044C, \u043E\u043F\u0440\u0430\u0432\u0434\u044B\u0432\u0430\u0442\u044C", "[\u02C8d\u0292\u028Cs.t\u026A.fa\u026A]", "Justify your database choice in the thesis.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 justification.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  // Устойчивость, абстракции и точность (25)
  ["en", "word", "B2", "liability", "\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0441\u0442\u044C; \u0443\u044F\u0437\u0432\u0438\u043C\u043E\u0441\u0442\u044C", "[\u02CCla\u026A.\u0259\u02C8b\u026Al.\u0259.ti]", "Hardcoded secrets become a serious liability.", "\u0422\u0430\u043A\u0436\u0435 \u2014 \u0444\u0438\u043D\u0430\u043D\u0441\u043E\u0432\u043E\u0435 \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u043E.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "methodology", "\u043C\u0435\u0442\u043E\u0434\u043E\u043B\u043E\u0433\u0438\u044F", "[\u02CCme\u03B8.\u0259\u02C8d\u0252l.\u0259.d\u0292i]", "Document your testing methodology clearly.", "\u041C\u043D. \u0447. \u2014 methodologies.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "milestone", "\u0432\u0435\u0445\u0430, \u043A\u043B\u044E\u0447\u0435\u0432\u043E\u0439 \u044D\u0442\u0430\u043F", "[\u02C8ma\u026Al.st\u0259\u028An]", "Set objective milestones for the diploma work.", "Collocation: reach a milestone.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "modify", "\u0438\u0437\u043C\u0435\u043D\u044F\u0442\u044C, \u043C\u043E\u0434\u0438\u0444\u0438\u0446\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8m\u0252d.\u026A.fa\u026A]", "Admins can modify catalog entries directly.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 modification.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "mutual", "\u0432\u0437\u0430\u0438\u043C\u043D\u044B\u0439, \u043E\u0431\u0449\u0438\u0439", "[\u02C8mju\u02D0.t\u0283u.\u0259l]", "Friends share mutual invites for live quizzes.", "Collocation: mutual respect/agreement.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "objective", "\u043E\u0431\u044A\u0435\u043A\u0442\u0438\u0432\u043D\u044B\u0439; \u0446\u0435\u043B\u044C", "[\u0259b\u02C8d\u0292ek.t\u026Av]", "Apply objective criteria during evaluation.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 subjective.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "obstacle", "\u043F\u0440\u0435\u043F\u044F\u0442\u0441\u0442\u0432\u0438\u0435", "[\u02C8\u0252b.st\u0259.k\u0259l]", "Time management is a common obstacle.", "Overcome an obstacle.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "ongoing", "\u0442\u0435\u043A\u0443\u0449\u0438\u0439, \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0430\u044E\u0449\u0438\u0439\u0441\u044F", "[\u02C8\u0252n\u02CC\u0261\u0259\u028A.\u026A\u014B]", "Learning English is an ongoing process.", "Collocation: ongoing maintenance.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "overhead", "\u043D\u0430\u043A\u043B\u0430\u0434\u043D\u044B\u0435 \u0440\u0430\u0441\u0445\u043E\u0434\u044B", "[\u02C8\u0259\u028A.v\u0259.hed]", "Avoid unnecessary network overhead on startup.", "\u0412 IT \u2014 \u0432\u044B\u0447\u0438\u0441\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435/\u0441\u0435\u0442\u0435\u0432\u044B\u0435 \u0438\u0437\u0434\u0435\u0440\u0436\u043A\u0438.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "persistent", "\u043D\u0430\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u044B\u0439; \u043F\u043E\u0441\u0442\u043E\u044F\u043D\u043D\u044B\u0439 (\u0434\u0430\u043D\u043D\u044B\u0435)", "[p\u0259\u02C8s\u026As.t\u0259nt]", "SQLite provides persistent storage across restarts.", "\u0412 IT \u2014 persistent volume/storage.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "perspective", "\u0442\u043E\u0447\u043A\u0430 \u0437\u0440\u0435\u043D\u0438\u044F, \u043F\u0435\u0440\u0441\u043F\u0435\u043A\u0442\u0438\u0432\u0430", "[p\u0259\u02C8spek.t\u026Av]", "Review the code from a reviewer perspective.", "From my perspective.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "plausible", "\u043F\u0440\u0430\u0432\u0434\u043E\u043F\u043E\u0434\u043E\u0431\u043D\u044B\u0439, \u0432\u0435\u0440\u043E\u044F\u0442\u043D\u044B\u0439", "[\u02C8pl\u0254\u02D0.z\u0259.b\u0259l]", "Quiz distractors should look plausible.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 implausible.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "precisely", "\u0442\u043E\u0447\u043D\u043E, \u0438\u043C\u0435\u043D\u043D\u043E", "[pr\u026A\u02C8sa\u026As.li]", "Explain precisely how SM-2 schedules intervals.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 precise.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "priority", "\u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442", "[pra\u026A\u02C8\u0252r.\u0259.ti]", "Due cards take top priority in review mode.", "\u041C\u043D. \u0447. \u2014 priorities.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "proficient", "\u0432\u043B\u0430\u0434\u0435\u044E\u0449\u0438\u0439 \u043D\u0430 \u0432\u044B\u0441\u043E\u043A\u043E\u043C \u0443\u0440\u043E\u0432\u043D\u0435", "[pr\u0259\u02C8f\u026A\u0283.\u0259nt]", "Become proficient with async Node.js patterns.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: proficient in / at.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "proportion", "\u0434\u043E\u043B\u044F, \u043F\u0440\u043E\u043F\u043E\u0440\u0446\u0438\u044F", "[pr\u0259\u02C8p\u0254\u02D0.\u0283\u0259n]", "A high proportion of learners start at A1.", "In proportion to.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "quantify", "\u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u0435\u043D\u043D\u043E \u043E\u0446\u0435\u043D\u0438\u0432\u0430\u0442\u044C", "[\u02C8kw\u0252n.t\u026A.fa\u026A]", "Quantify progress with mastery levels.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 quantifiable.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "refine", "\u0443\u0442\u043E\u0447\u043D\u044F\u0442\u044C, \u043E\u0442\u0442\u0430\u0447\u0438\u0432\u0430\u0442\u044C", "[r\u026A\u02C8fa\u026An]", "Refine the interface after user testing.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 refinement.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "reinforce", "\u0443\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C, \u0437\u0430\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C", "[\u02CCri\u02D0.\u026An\u02C8f\u0254\u02D0s]", "Typing drills reinforce active spelling.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 reinforcement.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "robust", "\u043F\u0440\u043E\u0447\u043D\u044B\u0439, \u043E\u0442\u043A\u0430\u0437\u043E\u0443\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u044B\u0439", "[r\u0259\u028A\u02C8b\u028Cst]", "Write robust error handling for external APIs.", "\u0427\u0430\u0441\u0442\u043E \u043E \u041F\u041E \u0438 \u043C\u0435\u0442\u043E\u0434\u043E\u043B\u043E\u0433\u0438\u044F\u0445.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "scope", "\u043E\u0431\u044A\u0451\u043C, \u0440\u0430\u043C\u043A\u0438 (\u0437\u0430\u0434\u0430\u0447\u0438)", "[sk\u0259\u028Ap]", "Keep each pull request narrow in scope.", "Scope of work \u2014 \u0440\u0430\u043C\u043A\u0438 \u043F\u0440\u043E\u0435\u043A\u0442\u0430.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "simulate", "\u043C\u043E\u0434\u0435\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u0441\u0438\u043C\u0443\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8s\u026Am.j\u028A.le\u026At]", "The timeline simulates four SM-2 reviews.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 simulation.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "sustainable", "\u0443\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u044B\u0439 (\u0434\u043E\u043B\u0433\u043E\u0441\u0440\u043E\u0447\u043D\u044B\u0439)", "[s\u0259\u02C8ste\u026A.n\u0259.b\u0259l]", "Ten minutes daily is a sustainable rhythm.", "\u0422\u0430\u043A\u0436\u0435 \u043E\u0431 \u044D\u043A\u043E\u043B\u043E\u0433\u0438\u0438 (sustainable energy).", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "B2", "trigger", "\u0437\u0430\u043F\u0443\u0441\u043A\u0430\u0442\u044C, \u0432\u044B\u0437\u044B\u0432\u0430\u0442\u044C; \u0442\u0440\u0438\u0433\u0433\u0435\u0440", "[\u02C8tr\u026A\u0261.\u0259r]", "Saving the form triggers a deck refresh.", "\u0412 \u0411\u0414 \u2014 SQL trigger.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "verify", "\u043F\u0440\u043E\u0432\u0435\u0440\u044F\u0442\u044C, \u0432\u0435\u0440\u0438\u0444\u0438\u0446\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8ver.\u026A.fa\u026A]", "Verify password hashes using timingSafeEqual.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 verification.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"]
];

// server/dal/catalog/enWordsB1Extra.ts
var EN_WORDS_B1_EXTRA = [
  ["en", "word", "B1", "abandon", "\u043F\u043E\u043A\u0438\u0434\u0430\u0442\u044C; \u043E\u0442\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C\u0441\u044F \u043E\u0442", "[\u0259\u02C8b\xE6n.d\u0259n]", "Never abandon a helpful habit after one busy week.", "\u041F\u0435\u0440\u0435\u0445\u043E\u0434\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "absolute", "\u0430\u0431\u0441\u043E\u043B\u044E\u0442\u043D\u044B\u0439, \u043F\u043E\u043B\u043D\u044B\u0439", "[\u02C8\xE6b.s\u0259.lu\u02D0t]", "There is no absolute shortcut to fluency.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 absolutely.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "academic", "\u0430\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u0438\u0439, \u0443\u0447\u0435\u0431\u043D\u044B\u0439", "[\u02CC\xE6k.\u0259\u02C8dem.\u026Ak]", "Academic papers favor clear structured prose.", "\u0421\u0443\u0449. \u2014 \xAB\u043F\u0440\u0435\u043F\u043E\u0434\u0430\u0432\u0430\u0442\u0435\u043B\u044C \u0432\u0443\u0437\u0430\xBB.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "access", "\u0434\u043E\u0441\u0442\u0443\u043F; \u043F\u043E\u043B\u0443\u0447\u0430\u0442\u044C \u0434\u043E\u0441\u0442\u0443\u043F", "[\u02C8\xE6k.ses]", "Students access their decks from any browser.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: access to + N.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "accompany", "\u0441\u043E\u043F\u0440\u043E\u0432\u043E\u0436\u0434\u0430\u0442\u044C", "[\u0259\u02C8k\u028Cm.p\u0259.ni]", "Audio should accompany every written example.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 accompaniment.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "account", "\u0443\u0447\u0451\u0442\u043D\u0430\u044F \u0437\u0430\u043F\u0438\u0441\u044C; \u043E\u0442\u0447\u0451\u0442; \u0441\u0447\u0451\u0442", "[\u0259\u02C8ka\u028Ant]", "Take context into account before answering.", "Take into account \u2014 \u0443\u0447\u0438\u0442\u044B\u0432\u0430\u0442\u044C.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "acknowledge", "\u043F\u0440\u0438\u0437\u043D\u0430\u0432\u0430\u0442\u044C, \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0442\u044C", "[\u0259k\u02C8n\u0252l.\u026Ad\u0292]", "Good engineers acknowledge limits honestly.", "\u041F\u043E\u0441\u043B\u0435 acknowledge \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "adapt", "\u043F\u0440\u0438\u0441\u043F\u043E\u0441\u043E\u0431\u043B\u044F\u0442\u044C(\u0441\u044F), \u0430\u0434\u0430\u043F\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u0259\u02C8d\xE6pt]", "Adapt your review pace to your exam schedule.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: adapt to.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "additional", "\u0434\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[\u0259\u02C8d\u026A\u0283.\u0259n.\u0259l]", "Add additional notes for tricky prepositions.", "\u041E\u0442 \u0441\u0443\u0449. addition.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "adjust", "\u043D\u0430\u0441\u0442\u0440\u0430\u0438\u0432\u0430\u0442\u044C, \u0440\u0435\u0433\u0443\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u0259\u02C8d\u0292\u028Cst]", "Adjust the session length from five to twenty cards.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 adjustment.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "admire", "\u0432\u043E\u0441\u0445\u0438\u0449\u0430\u0442\u044C\u0441\u044F", "[\u0259d\u02C8ma\u026A\u0259r]", "I admire how calmly she speaks during debates.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 admiration.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "admit", "\u043F\u0440\u0438\u0437\u043D\u0430\u0432\u0430\u0442\u044C; \u0434\u043E\u043F\u0443\u0441\u043A\u0430\u0442\u044C", "[\u0259d\u02C8m\u026At]", "He admitted making a small typo in the query.", "\u041F\u043E\u0441\u043B\u0435 admit \u2014 \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 (-ing)!", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "adopt", "\u043F\u0440\u0438\u043D\u0438\u043C\u0430\u0442\u044C (\u043F\u043E\u0434\u0445\u043E\u0434); \u0443\u0441\u044B\u043D\u043E\u0432\u043B\u044F\u0442\u044C", "[\u0259\u02C8d\u0252pt]", "Our team adopted automated unit testing early.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 adapt (\u0430\u0434\u0430\u043F\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C).", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "advance", "\u043F\u0440\u043E\u0434\u0432\u0438\u0433\u0430\u0442\u044C(\u0441\u044F); \u0430\u0432\u0430\u043D\u0441", "[\u0259d\u02C8v\u0251\u02D0ns]", "Prepare your slides well in advance.", "In advance \u2014 \u0437\u0430\u0440\u0430\u043D\u0435\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "afford", "\u043F\u043E\u0437\u0432\u043E\u043B\u0438\u0442\u044C \u0441\u0435\u0431\u0435 (\u0444\u0438\u043D\u0430\u043D\u0441\u043E\u0432\u043E/\u043F\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0438)", "[\u0259\u02C8f\u0254\u02D0d]", "We cannot afford to skip regression tests.", "\u041E\u0431\u044B\u0447\u043D\u043E \u0441 can / could + to V1.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "agency", "\u0430\u0433\u0435\u043D\u0442\u0441\u0442\u0432\u043E", "[\u02C8e\u026A.d\u0292\u0259n.si]", "A local design agency built the museum site.", "\u041C\u043D. \u0447. \u2014 agencies.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "agreement", "\u0441\u043E\u0433\u043B\u0430\u0448\u0435\u043D\u0438\u0435, \u0441\u043E\u0433\u043B\u0430\u0441\u0438\u0435", "[\u0259\u02C8\u0261ri\u02D0.m\u0259nt]", "Both speakers reached a clear agreement.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 agree.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "ahead", "\u0432\u043F\u0435\u0440\u0435\u0434\u0438", "[\u0259\u02C8hed]", "Plan ahead so deadlines never surprise you.", "Ahead of schedule \u2014 \u0441 \u043E\u043F\u0435\u0440\u0435\u0436\u0435\u043D\u0438\u0435\u043C.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "aim", "\u0446\u0435\u043B\u044C; \u0446\u0435\u043B\u0438\u0442\u044C\u0441\u044F, \u0441\u0442\u0440\u0435\u043C\u0438\u0442\u044C\u0441\u044F", "[e\u026Am]", "Our aim is to speak clearly and naturally.", "Aim to + V1 / aim at + -ing.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "alarm", "\u0442\u0440\u0435\u0432\u043E\u0433\u0430; \u0431\u0443\u0434\u0438\u043B\u044C\u043D\u0438\u043A", "[\u0259\u02C8l\u0251\u02D0m]", "Set a quiet evening alarm for daily review.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "B1", "allow", "\u043F\u043E\u0437\u0432\u043E\u043B\u044F\u0442\u044C, \u0440\u0430\u0437\u0440\u0435\u0448\u0430\u0442\u044C", "[\u0259\u02C8la\u028A]", "Bulk import allows loading thousands of entries.", "Allow sb to do / allow doing.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "alternative", "\u0430\u043B\u044C\u0442\u0435\u0440\u043D\u0430\u0442\u0438\u0432\u0430; \u0430\u043B\u044C\u0442\u0435\u0440\u043D\u0430\u0442\u0438\u0432\u043D\u044B\u0439", "[\u0254\u02D0l\u02C8t\u025C\u02D0.n\u0259.t\u026Av]", "Offer an alternative wording when translating.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: alternative to.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "ambition", "\u0430\u043C\u0431\u0438\u0446\u0438\u044F, \u0441\u0442\u0440\u0435\u043C\u043B\u0435\u043D\u0438\u0435", "[\xE6m\u02C8b\u026A\u0283.\u0259n]", "Her ambition is to defend her thesis in English.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 ambitious.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "anger", "\u0433\u043D\u0435\u0432, \u0437\u043B\u043E\u0441\u0442\u044C", "[\u02C8\xE6\u014B.\u0261\u0259r]", "Take a pause before replying in anger.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "annual", "\u0435\u0436\u0435\u0433\u043E\u0434\u043D\u044B\u0439", "[\u02C8\xE6n.ju.\u0259l]", "Students attend the annual software conference.", "\u0420\u0430\u0437 \u0432 \u0433\u043E\u0434.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "anxious", "\u0442\u0440\u0435\u0432\u043E\u0436\u043D\u044B\u0439, \u0432\u0437\u0432\u043E\u043B\u043D\u043E\u0432\u0430\u043D\u043D\u044B\u0439", "[\u02C8\xE6\u014Bk.\u0283\u0259s]", "Do not feel anxious about occasional typos.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: anxious about.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "apologize", "\u0438\u0437\u0432\u0438\u043D\u044F\u0442\u044C\u0441\u044F", "[\u0259\u02C8p\u0252l.\u0259.d\u0292a\u026Az]", "He apologized for sending the file late.", "Apologize to sb for sth.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "application", "\u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435; \u0437\u0430\u044F\u0432\u043A\u0430", "[\u02CC\xE6p.l\u026A\u02C8ke\u026A.\u0283\u0259n]", "The web application uses three clean layers.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 apply.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "appointment", "\u043D\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u043D\u0430\u044F \u0432\u0441\u0442\u0440\u0435\u0447\u0430, \u0437\u0430\u043F\u0438\u0441\u044C", "[\u0259\u02C8p\u0254\u026Ant.m\u0259nt]", "Book an appointment with your thesis advisor.", "Make/cancel an appointment.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "appreciate", "\u0446\u0435\u043D\u0438\u0442\u044C; \u0431\u044B\u0442\u044C \u043F\u0440\u0438\u0437\u043D\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u043C", "[\u0259\u02C8pri\u02D0.\u0283i.e\u026At]", "I really appreciate your honest code review.", "\u041F\u043E\u0441\u043B\u0435 appreciate \u2014 \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 (-ing).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "appropriate", "\u0443\u043C\u0435\u0441\u0442\u043D\u044B\u0439, \u043F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0438\u0439", "[\u0259\u02C8pr\u0259\u028A.pri.\u0259t]", "Choose the appropriate tense for each context.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 inappropriate.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "approve", "\u043E\u0434\u043E\u0431\u0440\u044F\u0442\u044C, \u0443\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0442\u044C", "[\u0259\u02C8pru\u02D0v]", "The reviewer approved the final architecture.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: approve of.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "architecture", "\u0430\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u0430", "[\u02C8\u0251\u02D0.k\u026A.tek.t\u0283\u0259r]", "Clean architecture simplifies future diploma work.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "arise", "\u0432\u043E\u0437\u043D\u0438\u043A\u0430\u0442\u044C, \u043F\u043E\u044F\u0432\u043B\u044F\u0442\u044C\u0441\u044F", "[\u0259\u02C8ra\u026Az]", "Questions arise naturally during code defense.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: arise \u2013 arose \u2013 arisen.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "outline", "\u043F\u043B\u0430\u043D, \u043D\u0430\u0431\u0440\u043E\u0441\u043E\u043A", "[\u02C8a\u028At.la\u026An]", "Write a short outline before drafting your essay.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "aspect", "\u0430\u0441\u043F\u0435\u043A\u0442, \u0441\u0442\u043E\u0440\u043E\u043D\u0430", "[\u02C8\xE6s.pekt]", "Test every aspect of the exercise engine.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "assist", "\u043F\u043E\u043C\u043E\u0433\u0430\u0442\u044C, \u0430\u0441\u0441\u0438\u0441\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u0259\u02C8s\u026Ast]", "The tutor can assist with grammar doubts.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 assistance.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "associate", "\u0430\u0441\u0441\u043E\u0446\u0438\u0438\u0440\u043E\u0432\u0430\u0442\u044C; \u043A\u043E\u043B\u043B\u0435\u0433\u0430", "[\u0259\u02C8s\u0259\u028A.si.e\u026At]", "Associate new words with vivid mental images.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: associate with.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "atmosphere", "\u0430\u0442\u043C\u043E\u0441\u0444\u0435\u0440\u0430, \u043E\u0431\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0430", "[\u02C8\xE6t.m\u0259.sf\u026A\u0259r]", "Warm colors create a calm study atmosphere.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "B1", "attach", "\u043F\u0440\u0438\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C, \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u044C", "[\u0259\u02C8t\xE6t\u0283]", "Attach your CSV file to import new words.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 attachment.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "attitude", "\u043E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u0435, \u043D\u0430\u0441\u0442\u0440\u043E\u0439", "[\u02C8\xE6t.\u026A.t\u0283u\u02D0d]", "A patient attitude makes hard grammar easier.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: attitude toward(s).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "authority", "\u0430\u0432\u0442\u043E\u0440\u0438\u0442\u0435\u0442; \u043F\u043E\u043B\u043D\u043E\u043C\u043E\u0447\u0438\u0435; \u0432\u043B\u0430\u0441\u0442\u044C", "[\u0254\u02D0\u02C8\u03B8\u0252r.\u0259.ti]", "Only administrators hold authority to edit users.", "\u041C\u043D. \u0447. \u2014 authorities.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "automatic", "\u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439", "[\u02CC\u0254\u02D0.t\u0259\u02C8m\xE6t.\u026Ak]", "Automatic advance is optional during practice.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 automatically.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "background", "\u0444\u043E\u043D; \u043E\u043F\u044B\u0442, \u043F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u043A\u0430", "[\u02C8b\xE6k.\u0261ra\u028And]", "Learners come from every technical background.", "In the background.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "backup", "\u0440\u0435\u0437\u0435\u0440\u0432\u043D\u0430\u044F \u043A\u043E\u043F\u0438\u044F", "[\u02C8b\xE6k.\u028Cp]", "Keep a weekly backup of your SQLite file.", "\u0412 IT \u2014 \u0432\u0430\u0436\u043D\u0435\u0439\u0448\u0430\u044F \u043F\u0440\u0430\u043A\u0442\u0438\u043A\u0430.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "barely", "\u0435\u0434\u0432\u0430, \u0441 \u0442\u0440\u0443\u0434\u043E\u043C", "[\u02C8be\u0259.li]", "Without context, you can barely guess the nuance.", "\u041E\u0442\u0440\u0438\u0446\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u043F\u043E \u0441\u043C\u044B\u0441\u043B\u0443 \u043D\u0430\u0440\u0435\u0447\u0438\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "barrier", "\u0431\u0430\u0440\u044C\u0435\u0440, \u043F\u0440\u0435\u043F\u044F\u0442\u0441\u0442\u0432\u0438\u0435", "[\u02C8b\xE6r.i.\u0259r]", "Daily practice lowers the language barrier.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "basis", "\u043E\u0441\u043D\u043E\u0432\u0430, \u0431\u0430\u0437\u0438\u0441", "[\u02C8be\u026A.s\u026As]", "Review words on a regular daily basis.", "\u041C\u043D. \u0447. \u2014 bases.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "blame", "\u0432\u0438\u043D\u0438\u0442\u044C; \u0432\u0438\u043D\u0430", "[ble\u026Am]", "Do not blame yourself for forgetting rare idioms.", "Blame sb for sth.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "border", "\u0433\u0440\u0430\u043D\u0438\u0446\u0430", "[\u02C8b\u0254\u02D0.d\u0259r]", "Use a thin paper border between cards.", "\u0422\u0430\u043A\u0436\u0435 \u0432 CSS \u0438 \u0433\u0435\u043E\u0433\u0440\u0430\u0444\u0438\u0438.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "B1", "branch", "\u0432\u0435\u0442\u0432\u044C; \u0444\u0438\u043B\u0438\u0430\u043B; \u0432\u0435\u0442\u043A\u0430 (Git)", "[br\u0251\u02D0nt\u0283]", "Create a clean feature branch before refactoring.", "\u041C\u043D. \u0447. \u2014 branches.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "brief", "\u043A\u0440\u0430\u0442\u043A\u0438\u0439; \u0438\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u0430\u0436", "[bri\u02D0f]", "Keep grammar notes brief and memorable.", "In brief \u2014 \u0432\u043A\u0440\u0430\u0442\u0446\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "broad", "\u0448\u0438\u0440\u043E\u043A\u0438\u0439, \u043E\u0431\u0448\u0438\u0440\u043D\u044B\u0439", "[br\u0254\u02D0d]", "Read widely to build a broad vocabulary.", "\u0413\u043B\u0430\u0433\u043E\u043B \u2014 broaden.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "budget", "\u0431\u044E\u0434\u0436\u0435\u0442", "[\u02C8b\u028Cd\u0292.\u026At]", "Even on a tight budget, learning stays free.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "campaign", "\u043A\u0430\u043C\u043F\u0430\u043D\u0438\u044F", "[k\xE6m\u02C8pe\u026An]", "The university launched a reading campaign.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 company (\u043A\u043E\u043C\u043F\u0430\u043D\u0438\u044F).", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "capable", "\u0441\u043F\u043E\u0441\u043E\u0431\u043D\u044B\u0439", "[\u02C8ke\u026A.p\u0259.b\u0259l]", "Every learner is capable of steady progress.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: capable of + V-ing.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "capacity", "\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u043E\u0441\u0442\u044C; \u0441\u043F\u043E\u0441\u043E\u0431\u043D\u043E\u0441\u0442\u044C", "[k\u0259\u02C8p\xE6s.\u0259.ti]", "Focus improves your working memory capacity.", "\u041C\u043D. \u0447. \u2014 capacities.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "capture", "\u0437\u0430\u0445\u0432\u0430\u0442\u044B\u0432\u0430\u0442\u044C; \u0444\u0438\u043A\u0441\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8k\xE6p.t\u0283\u0259r]", "Capture new phrases right as you encounter them.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "causality", "\u043F\u0440\u0438\u0447\u0438\u043D\u043D\u043E\u0441\u0442\u044C", "[k\u0254\u02D0\u02C8z\xE6l.\u0259.ti]", "Understanding causality makes arguments much clearer.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "channel", "\u043A\u0430\u043D\u0430\u043B; \u043D\u0430\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C", "[\u02C8t\u0283\xE6n.\u0259l]", "Channel your curiosity into one daily topic.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "chapter", "\u0433\u043B\u0430\u0432\u0430 (\u043A\u043D\u0438\u0433\u0438)", "[\u02C8t\u0283\xE6p.t\u0259r]", "Finish chapter two before Monday\u2019s seminar.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "charity", "\u0431\u043B\u0430\u0433\u043E\u0442\u0432\u043E\u0440\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C", "[\u02C8t\u0283\xE6r.\u0259.ti]", "She volunteers at a local literacy charity.", "\u041C\u043D. \u0447. \u2014 charities.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "client", "\u043A\u043B\u0438\u0435\u043D\u0442", "[\u02C8kla\u026A.\u0259nt]", "The client sends JSON requests to the server.", "\u0412 IT \u0438 \u0431\u0438\u0437\u043D\u0435\u0441\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "climate", "\u043A\u043B\u0438\u043C\u0430\u0442", "[\u02C8kla\u026A.m\u0259t]", "Kyoto enjoys a mild autumn climate.", "Climate change.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "B1", "clue", "\u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430, \u0437\u0430\u0446\u0435\u043F\u043A\u0430", "[klu\u02D0]", "Use the sentence context as a clue.", "Not have a clue \u2014 \u043F\u043E\u043D\u044F\u0442\u0438\u044F \u043D\u0435 \u0438\u043C\u0435\u0442\u044C.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "code", "\u043A\u043E\u0434; \u043A\u043E\u0434\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[k\u0259\u028Ad]", "Comment the key data modules in your code.", "\u0412 IT \u2014 \u043D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "collapse", "\u0440\u0443\u0448\u0438\u0442\u044C\u0441\u044F, \u043E\u0431\u0432\u0430\u043B\u0438\u0432\u0430\u0442\u044C\u0441\u044F", "[k\u0259\u02C8l\xE6ps]", "Poor planning can make tight schedules collapse.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "colleague", "\u043A\u043E\u043B\u043B\u0435\u0433\u0430", "[\u02C8k\u0252l.i\u02D0\u0261]", "Share your word list with a colleague.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 college!", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "column", "\u043A\u043E\u043B\u043E\u043D\u043A\u0430, \u0441\u0442\u043E\u043B\u0431\u0435\u0446", "[\u02C8k\u0252l.\u0259m]", "Match the left column to the right translations.", "\u0411\u0443\u043A\u0432\u0430 n \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "comfort", "\u0443\u0442\u0435\u0448\u0435\u043D\u0438\u0435; \u043A\u043E\u043C\u0444\u043E\u0440\u0442", "[\u02C8k\u028Cm.f\u0259t]", "Read outside your comfort zone to grow.", "Comfort zone.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "B1", "command", "\u043A\u043E\u043C\u0430\u043D\u0434\u0430; \u0432\u043B\u0430\u0434\u0435\u043D\u0438\u0435 (\u044F\u0437\u044B\u043A\u043E\u043C)", "[k\u0259\u02C8m\u0251\u02D0nd]", "She has a strong command of formal English.", "\u0422\u0430\u043A\u0436\u0435 \u043A\u043E\u043C\u0430\u043D\u0434\u0430 \u0432 \u0442\u0435\u0440\u043C\u0438\u043D\u0430\u043B\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "comment", "\u043A\u043E\u043C\u043C\u0435\u043D\u0442\u0430\u0440\u0438\u0439; \u043A\u043E\u043C\u043C\u0435\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8k\u0252m.ent]", "Leave a clear comment explaining why, not what.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: comment on.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "commit", "\u0441\u043E\u0432\u0435\u0440\u0448\u0430\u0442\u044C; \u0444\u0438\u043A\u0441\u0438\u0440\u043E\u0432\u0430\u0442\u044C (Git)", "[k\u0259\u02C8m\u026At]", "Commit your verified changes in small steps.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 commitment.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "community", "\u0441\u043E\u043E\u0431\u0449\u0435\u0441\u0442\u0432\u043E", "[k\u0259\u02C8mju\u02D0.n\u0259.ti]", "An active community keeps learners motivated.", "\u041C\u043D. \u0447. \u2014 communities.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "compete", "\u0441\u043E\u0440\u0435\u0432\u043D\u043E\u0432\u0430\u0442\u044C\u0441\u044F, \u043A\u043E\u043D\u043A\u0443\u0440\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[k\u0259m\u02C8pi\u02D0t]", "Compete in friendly five-question duels.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 competition.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "complain", "\u0436\u0430\u043B\u043E\u0432\u0430\u0442\u044C\u0441\u044F", "[k\u0259m\u02C8ple\u026An]", "Users complain when transitions feel too slow.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: complain about.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "complex", "\u0441\u043B\u043E\u0436\u043D\u044B\u0439, \u043A\u043E\u043C\u043F\u043B\u0435\u043A\u0441\u043D\u044B\u0439", "[\u02C8k\u0252m.pleks]", "Break complex grammar rules into short examples.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 complexity.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "component", "\u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442, \u0447\u0430\u0441\u0442\u044C", "[k\u0259m\u02C8p\u0259\u028A.n\u0259nt]", "Each UI component handles a single task.", "\u0427\u0430\u0441\u0442\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D \u0430\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u044B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "concept", "\u043F\u043E\u043D\u044F\u0442\u0438\u0435, \u043A\u043E\u043D\u0446\u0435\u043F\u0446\u0438\u044F", "[\u02C8k\u0252n.sept]", "Grasp the core concept before memorizing exceptions.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "concern", "\u0437\u0430\u0431\u043E\u0442\u0430; \u0431\u0435\u0441\u043F\u043E\u043A\u043E\u0438\u0442\u044C; \u043A\u0430\u0441\u0430\u0442\u044C\u0441\u044F", "[k\u0259n\u02C8s\u025C\u02D0n]", "Privacy is a primary concern for web apps.", "Be concerned about.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "condition", "\u0443\u0441\u043B\u043E\u0432\u0438\u0435; \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435", "[k\u0259n\u02C8d\u026A\u0283.\u0259n]", "Check the condition before running the loop.", "On condition that \u2014 \u043F\u0440\u0438 \u0443\u0441\u043B\u043E\u0432\u0438\u0438.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "conduct", "\u043F\u0440\u043E\u0432\u043E\u0434\u0438\u0442\u044C; \u043F\u043E\u0432\u0435\u0434\u0435\u043D\u0438\u0435", "[k\u0259n\u02C8d\u028Ckt]", "Conduct a short test with real classmates.", "\u041A\u0430\u043A \u0441\u0443\u0449. \u0443\u0434\u0430\u0440\u0435\u043D\u0438\u0435 \u043D\u0430 1-\u0439 \u0441\u043B\u043E\u0433.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "conflict", "\u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442, \u043F\u0440\u043E\u0442\u0438\u0432\u043E\u0440\u0435\u0447\u0438\u0435", "[\u02C8k\u0252n.fl\u026Akt]", "Resolve merge conflicts carefully before building.", "\u0413\u043B\u0430\u0433\u043E\u043B \u2014 \u0443\u0434\u0430\u0440\u0435\u043D\u0438\u0435 \u043D\u0430 2-\u0439 \u0441\u043B\u043E\u0433.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "confuse", "\u043F\u0443\u0442\u0430\u0442\u044C, \u0441\u043C\u0443\u0449\u0430\u0442\u044C", "[k\u0259n\u02C8fju\u02D0z]", "Do not confuse affect and effect in writing.", "Confusing / confused.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "constant", "\u043F\u043E\u0441\u0442\u043E\u044F\u043D\u043D\u044B\u0439", "[\u02C8k\u0252n.st\u0259nt]", "Constant exposure makes idioms feel natural.", "\u0412 \u043F\u0440\u043E\u0433\u0440\u0430\u043C\u043C\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0438 \u2014 \u043A\u043E\u043D\u0441\u0442\u0430\u043D\u0442\u0430.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "construct", "\u0441\u0442\u0440\u043E\u0438\u0442\u044C, \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[k\u0259n\u02C8str\u028Ckt]", "Construct a sentence using the pattern below.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 construction.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "consume", "\u043F\u043E\u0442\u0440\u0435\u0431\u043B\u044F\u0442\u044C, \u0440\u0430\u0441\u0445\u043E\u0434\u043E\u0432\u0430\u0442\u044C", "[k\u0259n\u02C8sju\u02D0m]", "Consume English content you genuinely enjoy.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 consumption.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "B1", "content", "\u0441\u043E\u0434\u0435\u0440\u0436\u0430\u043D\u0438\u0435; \u0434\u043E\u0432\u043E\u043B\u044C\u043D\u044B\u0439", "[\u02C8k\u0252n.tent]", "Study authentic content beyond textbook lists.", "Be content with \u2014 \u0434\u043E\u0432\u043E\u043B\u044C\u043D\u044B\u0439.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "contrast", "\u043A\u043E\u043D\u0442\u0440\u0430\u0441\u0442; \u043F\u0440\u043E\u0442\u0438\u0432\u043E\u043F\u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C", "[\u02C8k\u0252n.tr\u0251\u02D0st]", "Contrast past simple with present perfect.", "In contrast \u2014 \u043D\u0430\u043F\u0440\u043E\u0442\u0438\u0432.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "convinced", "\u0443\u0431\u0435\u0436\u0434\u0451\u043D\u043D\u044B\u0439", "[k\u0259n\u02C8v\u026Anst]", "I am convinced that spacing beats cramming.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: convinced of / that.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "cooperate", "\u0441\u043E\u0442\u0440\u0443\u0434\u043D\u0438\u0447\u0430\u0442\u044C", "[k\u0259\u028A\u02C8\u0252p.\u0259.re\u026At]", "Frontend and backend cooperate via strict APIs.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 cooperation.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "cope", "\u0441\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C\u0441\u044F (\u0441 \u0442\u0440\u0443\u0434\u043D\u043E\u0441\u0442\u044C\u044E)", "[k\u0259\u028Ap]", "Cope with fast speech by practicing listening.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: cope with.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "core", "\u044F\u0434\u0440\u043E, \u0441\u0443\u0442\u044C; \u043E\u0441\u043D\u043E\u0432\u043D\u043E\u0439", "[k\u0254\u02D0r]", "This deck covers the core English lexicon.", "Core vocabulary.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "corporate", "\u043A\u043E\u0440\u043F\u043E\u0440\u0430\u0442\u0438\u0432\u043D\u044B\u0439", "[\u02C8k\u0254\u02D0.p\u0259r.\u0259t]", "Corporate emails rely on polite fixed phrases.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "creative", "\u0442\u0432\u043E\u0440\u0447\u0435\u0441\u043A\u0438\u0439", "[kri\u02C8e\u026A.t\u026Av]", "Make creative sentences to anchor new verbs.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 create.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "credit", "\u043A\u0440\u0435\u0434\u0438\u0442; \u0437\u0430\u0441\u043B\u0443\u0433\u0430; \u0437\u0430\u0447\u0451\u0442", "[\u02C8kred.\u026At]", "Give credit to the source of open datasets.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "crisis", "\u043A\u0440\u0438\u0437\u0438\u0441", "[\u02C8kra\u026A.s\u026As]", "Backup files prevent a sudden data crisis.", "\u041C\u043D. \u0447. \u2014 crises [\u02C8kra\u026A.si\u02D0z].", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "critical", "\u043A\u0440\u0438\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439, \u0440\u0435\u0448\u0430\u044E\u0449\u0438\u0439", "[\u02C8kr\u026At.\u026A.k\u0259l]", "Critical thinking improves every essay draft.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: critical of.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "criticize", "\u043A\u0440\u0438\u0442\u0438\u043A\u043E\u0432\u0430\u0442\u044C", "[\u02C8kr\u026At.\u026A.sa\u026Az]", "Criticize the code pattern, never the author.", "\u0411\u0440\u0438\u0442.: criticise.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "current", "\u0442\u0435\u043A\u0443\u0449\u0438\u0439; \u0442\u0435\u0447\u0435\u043D\u0438\u0435", "[\u02C8k\u028Cr.\u0259nt]", "Display the current mastery level clearly.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 currently.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "custom", "\u043E\u0431\u044B\u0447\u0430\u0439; \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C\u0441\u043A\u0438\u0439", "[\u02C8k\u028Cs.t\u0259m]", "Add custom cards for rare domain terms.", "\u0412 IT \u2014 \xAB\u043D\u0430\u0441\u0442\u0440\u0430\u0438\u0432\u0430\u0435\u043C\u044B\u0439\xBB.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "B1", "cycle", "\u0446\u0438\u043A\u043B; \u0432\u0435\u043B\u043E\u0441\u0438\u043F\u0435\u0434", "[\u02C8sa\u026A.k\u0259l]", "Each SM-2 cycle extends the review gap.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "B1", "damage", "\u0443\u0449\u0435\u0440\u0431; \u043F\u043E\u0432\u0440\u0435\u0436\u0434\u0430\u0442\u044C", "[\u02C8d\xE6m.\u026Ad\u0292]", "Avoid hasty edits that damage clean modules.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435!", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "data", "\u0434\u0430\u043D\u043D\u044B\u0435", "[\u02C8de\u026A.t\u0259]", "SQLite stores user data reliably on disk.", "\u0412 \u0441\u043E\u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u043C IT \u0447\u0430\u0449\u0435 \u0441 is.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "database", "\u0431\u0430\u0437\u0430 \u0434\u0430\u043D\u043D\u044B\u0445", "[\u02C8de\u026A.t\u0259.be\u026As]", "Indexes speed up large database searches.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "debate", "\u0434\u0435\u0431\u0430\u0442\u044B, \u0434\u0438\u0441\u043A\u0443\u0441\u0441\u0438\u044F; \u0441\u043F\u043E\u0440\u0438\u0442\u044C", "[d\u026A\u02C8be\u026At]", "Join a friendly debate to practice persuasion.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "decade", "\u0434\u0435\u0441\u044F\u0442\u0438\u043B\u0435\u0442\u0438\u0435", "[\u02C8dek.e\u026Ad]", "Web tools changed rapidly over the last decade.", "\u0414\u0435\u0441\u044F\u0442\u044C \u043B\u0435\u0442.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "B1", "decline", "\u0441\u043D\u0438\u0436\u0435\u043D\u0438\u0435; \u043E\u0442\u043A\u043B\u043E\u043D\u044F\u0442\u044C", "[d\u026A\u02C8kla\u026An]", "Errors decline steadily with daily recall.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "defend", "\u0437\u0430\u0449\u0438\u0449\u0430\u0442\u044C", "[d\u026A\u02C8fend]", "Defend your design choices clearly in front of faculty.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 defense.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "demand", "\u0442\u0440\u0435\u0431\u043E\u0432\u0430\u043D\u0438\u0435; \u0441\u043F\u0440\u043E\u0441; \u0442\u0440\u0435\u0431\u043E\u0432\u0430\u0442\u044C", "[d\u026A\u02C8m\u0251\u02D0nd]", "Modern roles demand clear English documentation.", "In demand \u2014 \u0432\u043E\u0441\u0442\u0440\u0435\u0431\u043E\u0432\u0430\u043D\u043D\u044B\u0439.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "deny", "\u043E\u0442\u0440\u0438\u0446\u0430\u0442\u044C", "[d\u026A\u02C8na\u026A]", "He denied changing the database schema.", "\u041F\u043E\u0441\u043B\u0435 deny \u2014 \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 (-ing)!", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "dependent", "\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u044B\u0439", "[d\u026A\u02C8pen.d\u0259nt]", "Keep the presentation layer independent, not dependent.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: dependent on.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "deserve", "\u0437\u0430\u0441\u043B\u0443\u0436\u0438\u0432\u0430\u0442\u044C", "[d\u026A\u02C8z\u025C\u02D0v]", "Clean unit tests deserve a place in every thesis.", "Deserve + N / to V1.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "desire", "\u0436\u0435\u043B\u0430\u043D\u0438\u0435; \u0441\u0438\u043B\u044C\u043D\u043E \u0436\u0435\u043B\u0430\u0442\u044C", "[d\u026A\u02C8za\u026A\u0259r]", "A steady desire to learn beats pure talent.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "despite", "\u043D\u0435\u0441\u043C\u043E\u0442\u0440\u044F \u043D\u0430", "[d\u026A\u02C8spa\u026At]", "Despite the rain, we walked to the library.", "\u0411\u0415\u0417 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 of! (in spite of).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "destroy", "\u0440\u0430\u0437\u0440\u0443\u0448\u0430\u0442\u044C, \u0443\u043D\u0438\u0447\u0442\u043E\u0436\u0430\u0442\u044C", "[d\u026A\u02C8str\u0254\u026A]", "Never run commands that destroy live data.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 destruction.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "B1", "determine", "\u043E\u043F\u0440\u0435\u0434\u0435\u043B\u044F\u0442\u044C, \u0443\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0442\u044C", "[d\u026A\u02C8t\u025C\u02D0.m\u026An]", "Metrics determine which mode needs work.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 determination.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "devote", "\u043F\u043E\u0441\u0432\u044F\u0449\u0430\u0442\u044C (\u0432\u0440\u0435\u043C\u044F, \u0441\u0438\u043B\u044B)", "[d\u026A\u02C8v\u0259\u028At]", "Devote fifteen calm minutes every morning.", "Devote time to + N / -ing.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "discipline", "\u0434\u0438\u0441\u0446\u0438\u043F\u043B\u0438\u043D\u0430", "[\u02C8d\u026As.\u0259.pl\u026An]", "Quiet discipline outperforms rare bursts of energy.", "\u0422\u0430\u043A\u0436\u0435 \u0443\u0447\u0435\u0431\u043D\u0430\u044F \u0434\u0438\u0441\u0446\u0438\u043F\u043B\u0438\u043D\u0430.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "display", "\u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u0442\u044C; \u044D\u043A\u0440\u0430\u043D, \u043F\u043E\u043A\u0430\u0437", "[d\u026A\u02C8sple\u026A]", "Display only useful hints after each attempt.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "distinguish", "\u0440\u0430\u0437\u043B\u0438\u0447\u0430\u0442\u044C", "[d\u026A\u02C8st\u026A\u014B.\u0261w\u026A\u0283]", "Distinguish active recall from passive rereading.", "Distinguish between A and B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "divide", "\u0434\u0435\u043B\u0438\u0442\u044C, \u0440\u0430\u0437\u0434\u0435\u043B\u044F\u0442\u044C", "[d\u026A\u02C8va\u026Ad]", "Divide large word sets by practical topic.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: divide into.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "document", "\u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442; \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8d\u0252k.j\u028A.m\u0259nt]", "Document every public service function cleanly.", "\u0423\u0434\u0430\u0440\u0435\u043D\u0438\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u0442\u0441\u044F \u043D\u0430 1-\u043C \u0441\u043B\u043E\u0433\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "domestic", "\u0434\u043E\u043C\u0430\u0448\u043D\u0438\u0439; \u0432\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u0438\u0439", "[d\u0259\u02C8mes.t\u026Ak]", "Domestic flights rarely require a passport.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 international.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "B1", "dominant", "\u0434\u043E\u043C\u0438\u043D\u0438\u0440\u0443\u044E\u0449\u0438\u0439, \u043F\u0440\u0435\u043E\u0431\u043B\u0430\u0434\u0430\u044E\u0449\u0438\u0439", "[\u02C8d\u0252m.\u026A.n\u0259nt]", "Visual cues play a dominant role in recall.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 dominate.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "double", "\u0434\u0432\u043E\u0439\u043D\u043E\u0439; \u0443\u0434\u0432\u0430\u0438\u0432\u0430\u0442\u044C", "[\u02C8d\u028Cb.\u0259l]", "Double your progress by reading and speaking.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "B1", "due", "\u0437\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439; \u0434\u043E\u043B\u0436\u043D\u044B\u0439", "[dju\u02D0]", "Review due cards before importing new batches.", "Due to \u2014 \u0438\u0437-\u0437\u0430, \u0432\u0441\u043B\u0435\u0434\u0441\u0442\u0432\u0438\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "duty", "\u043E\u0431\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u044C, \u0434\u043E\u043B\u0433", "[\u02C8dju\u02D0.ti]", "Testing edge cases is part of our duty.", "\u041C\u043D. \u0447. \u2014 duties.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "economy", "\u044D\u043A\u043E\u043D\u043E\u043C\u0438\u043A\u0430", "[\u026A\u02C8k\u0252n.\u0259.mi]", "Global software teams shape the modern economy.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u043F\u0440\u0438\u043B. economic / economical.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "edit", "\u0440\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8ed.\u026At]", "Edit any personal card directly in place.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 edition.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "educate", "\u043E\u0431\u0443\u0447\u0430\u0442\u044C, \u043F\u0440\u043E\u0441\u0432\u0435\u0449\u0430\u0442\u044C", "[\u02C8ed\u0292.\u028A.ke\u026At]", "Good software tools educate while you practice.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 education.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "element", "\u044D\u043B\u0435\u043C\u0435\u043D\u0442, \u0441\u043E\u0441\u0442\u0430\u0432\u043D\u0430\u044F \u0447\u0430\u0441\u0442\u044C", "[\u02C8el.\u026A.m\u0259nt]", "Clear feedback is a core element of games.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "emotion", "\u044D\u043C\u043E\u0446\u0438\u044F, \u0447\u0443\u0432\u0441\u0442\u0432\u043E", "[\u026A\u02C8m\u0259\u028A.\u0283\u0259n]", "Stories tie new vocabulary to real emotion.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 emotional.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "emphasis", "\u0430\u043A\u0446\u0435\u043D\u0442, \u0443\u0434\u0430\u0440\u0435\u043D\u0438\u0435, \u0443\u043F\u043E\u0440", "[\u02C8em.f\u0259.s\u026As]", "Put emphasis on practical everyday collocations.", "\u041C\u043D. \u0447. \u2014 emphases.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "encounter", "\u0441\u0442\u0430\u043B\u043A\u0438\u0432\u0430\u0442\u044C\u0441\u044F, \u0432\u0441\u0442\u0440\u0435\u0447\u0430\u0442\u044C", "[\u026An\u02C8ka\u028An.t\u0259r]", "Save new words you encounter in real docs.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "renewable", "\u0432\u043E\u0437\u043E\u0431\u043D\u043E\u0432\u043B\u044F\u0435\u043C\u044B\u0439", "[r\u026A\u02C8nju\u02D0.\u0259.b\u0259l]", "Solar and wind are renewable sources of energy.", "\u0427\u0430\u0441\u0442\u043E\u0435 \u044D\u043A\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "B1", "engage", "\u0432\u043E\u0432\u043B\u0435\u043A\u0430\u0442\u044C(\u0441\u044F), \u0443\u0447\u0430\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C", "[\u026An\u02C8\u0261e\u026Ad\u0292]", "Interactive cloze tasks engage deeper memory.", "Engage in / with.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "enormous", "\u043E\u0433\u0440\u043E\u043C\u043D\u044B\u0439", "[\u026A\u02C8n\u0254\u02D0.m\u0259s]", "Steady practice creates an enormous advantage.", "\u0421\u0438\u043B\u044C\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "entire", "\u0432\u0435\u0441\u044C, \u0446\u0435\u043B\u044B\u0439", "[\u026An\u02C8ta\u026A\u0259r]", "We migrated the entire database in one step.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 entirely.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "entry", "\u0437\u0430\u043F\u0438\u0441\u044C; \u0432\u0445\u043E\u0434", "[\u02C8en.tri]", "Each dictionary entry tracks SM-2 history.", "\u041C\u043D. \u0447. \u2014 entries.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "equal", "\u0440\u0430\u0432\u043D\u044B\u0439; \u0440\u0430\u0432\u043D\u044F\u0442\u044C\u0441\u044F", "[\u02C8i\u02D0.kw\u0259l]", "Every learner gets equal access to exercises.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 equally.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "error", "\u043E\u0448\u0438\u0431\u043A\u0430", "[\u02C8er.\u0259r]", "Read the exact error message before fixing.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 mistake.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "escape", "\u0443\u0431\u0435\u0433\u0430\u0442\u044C, \u0438\u0437\u0431\u0435\u0433\u0430\u0442\u044C", "[\u026A\u02C8ske\u026Ap]", "Escape quotes properly when parsing CSV rows.", "\u0412 IT \u2014 \u044D\u043A\u0440\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u0438\u043C\u0432\u043E\u043B\u044B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "establish", "\u043E\u0441\u043D\u043E\u0432\u044B\u0432\u0430\u0442\u044C, \u0443\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0442\u044C", "[\u026A\u02C8st\xE6b.l\u026A\u0283]", "Establish a quiet evening study routine.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 establishment.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "ethnic", "\u044D\u0442\u043D\u0438\u0447\u0435\u0441\u043A\u0438\u0439", "[\u02C8e\u03B8.n\u026Ak]", "Big cities celebrate diverse ethnic traditions.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "B1", "currency", "\u0432\u0430\u043B\u044E\u0442\u0430", "[\u02C8k\u028Cr.\u0259n.si]", "Check the local currency before travelling abroad.", "\u0418\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "existing", "\u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439", "[\u026A\u0261\u02C8z\u026As.t\u026A\u014B]", "Keep existing accounts intact during migration.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 exist.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "expense", "\u0440\u0430\u0441\u0445\u043E\u0434, \u0437\u0430\u0442\u0440\u0430\u0442\u0430", "[\u026Ak\u02C8spens]", "At the expense of clarity, avoid giant files.", "At the expense of \u2014 \u0446\u0435\u043D\u043E\u0439.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "experiment", "\u044D\u043A\u0441\u043F\u0435\u0440\u0438\u043C\u0435\u043D\u0442; \u044D\u043A\u0441\u043F\u0435\u0440\u0438\u043C\u0435\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u026Ak\u02C8sper.\u026A.m\u0259nt]", "Experiment with both EN-to-RU and RU-to-EN modes.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: experiment with.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "expert", "\u044D\u043A\u0441\u043F\u0435\u0440\u0442; \u043E\u043F\u044B\u0442\u043D\u044B\u0439", "[\u02C8ek.sp\u025C\u02D0t]", "Even an expert still double-checks rare idioms.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: expert in / at.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "export", "\u044D\u043A\u0441\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C; \u044D\u043A\u0441\u043F\u043E\u0440\u0442", "[\u026Ak\u02C8sp\u0254\u02D0t]", "Export your personal deck to CSV anytime.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 import.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "expose", "\u043F\u043E\u0434\u0432\u0435\u0440\u0433\u0430\u0442\u044C; \u0437\u043D\u0430\u043A\u043E\u043C\u0438\u0442\u044C \u0441", "[\u026Ak\u02C8sp\u0259\u028Az]", "Expose yourself to real English every day.", "Expose sb to sth.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "express", "\u0432\u044B\u0440\u0430\u0436\u0430\u0442\u044C", "[\u026Ak\u02C8spres]", "Express your own opinion in two clear sentences.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 expression.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "extend", "\u0440\u0430\u0441\u0448\u0438\u0440\u044F\u0442\u044C, \u043F\u0440\u043E\u0434\u043B\u0435\u0432\u0430\u0442\u044C", "[\u026Ak\u02C8stend]", "Extend your vocabulary with high-frequency lists.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 extension.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "external", "\u0432\u043D\u0435\u0448\u043D\u0438\u0439", "[\u026Ak\u02C8st\u025C\u02D0.n\u0259l]", "Avoid relying on fragile external links.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 internal.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "factor", "\u0444\u0430\u043A\u0442\u043E\u0440, \u043F\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C", "[\u02C8f\xE6k.t\u0259r]", "The ease factor adjusts after every rating.", "SM-2 term: ease factor.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "failure", "\u043D\u0435\u0443\u0434\u0430\u0447\u0430, \u0441\u0431\u043E\u0439", "[\u02C8fe\u026A.lj\u0259r]", "Treat every failure as a signal to review.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 success.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "familiar", "\u0437\u043D\u0430\u043A\u043E\u043C\u044B\u0439", "[f\u0259\u02C8m\u026Al.i.\u0259r]", "Keep practicing until the phrase sounds familiar.", "Familiar with (sth) / to (sb).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "fashion", "\u043C\u043E\u0434\u0430; \u043C\u0430\u043D\u0435\u0440\u0430", "[\u02C8f\xE6\u0283.\u0259n]", "Words stay useful far longer than fast fashion.", "In a timely fashion.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "B1", "fault", "\u0432\u0438\u043D\u0430; \u043D\u0435\u0438\u0441\u043F\u0440\u0430\u0432\u043D\u043E\u0441\u0442\u044C", "[f\u0254\u02D0lt]", "A single missed key is nobody\u2019s fault.", "Find fault with \u2014 \u043F\u0440\u0438\u0434\u0438\u0440\u0430\u0442\u044C\u0441\u044F.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "fear", "\u0441\u0442\u0440\u0430\u0445; \u0431\u043E\u044F\u0442\u044C\u0441\u044F", "[f\u026A\u0259r]", "Consistent speaking shrinks your fear of errors.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "figure", "\u0446\u0438\u0444\u0440\u0430; \u0444\u0438\u0433\u0443\u0440\u0430; \u043F\u043E\u043D\u044F\u0442\u044C", "[\u02C8f\u026A\u0261.\u0259r]", "Figure out the meaning from the whole sentence.", "\u0424\u0440\u0430\u0437\u043E\u0432\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B figure out.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "file", "\u0444\u0430\u0439\u043B; \u043F\u043E\u0434\u0430\u0432\u0430\u0442\u044C (\u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442)", "[fa\u026Al]", "Upload a UTF-8 CSV file to import terms.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "filter", "\u0444\u0438\u043B\u044C\u0442\u0440; \u0444\u0438\u043B\u044C\u0442\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8f\u026Al.t\u0259r]", "Filter the catalog by level, topic, and status.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "firm", "\u0442\u0432\u0451\u0440\u0434\u044B\u0439; \u0444\u0438\u0440\u043C\u0430", "[f\u025C\u02D0m]", "Build a firm habit of five minutes daily.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 firmly.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "flow", "\u043F\u043E\u0442\u043E\u043A; \u0442\u0435\u0447\u044C", "[fl\u0259\u028A]", "Smooth transitions keep the session in flow.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "force", "\u0441\u0438\u043B\u0430; \u0437\u0430\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C", "[f\u0254\u02D0s]", "Do not force yourself to memorize without context.", "Force sb to do sth.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "format", "\u0444\u043E\u0440\u043C\u0430\u0442; \u0444\u043E\u0440\u043C\u0430\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8f\u0254\u02D0.m\xE6t]", "CSV and JSON are standard import formats.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "foundation", "\u043E\u0441\u043D\u043E\u0432\u0430\u043D\u0438\u0435, \u0444\u0443\u043D\u0434\u0430\u043C\u0435\u043D\u0442", "[fa\u028An\u02C8de\u026A.\u0283\u0259n]", "A1 and A2 form the foundation of speech.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "freedom", "\u0441\u0432\u043E\u0431\u043E\u0434\u0430", "[\u02C8fri\u02D0.d\u0259m]", "Manual entry gives freedom for rare terms.", "\u041E\u0442 \u043F\u0440\u0438\u043B. free.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "function", "\u0444\u0443\u043D\u043A\u0446\u0438\u044F; \u0444\u0443\u043D\u043A\u0446\u0438\u043E\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8f\u028C\u014Bk.\u0283\u0259n]", "Each pure function should be unit tested.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "fund", "\u0444\u043E\u043D\u0434; \u0444\u0438\u043D\u0430\u043D\u0441\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[f\u028Cnd]", "Open grants fund many public word lists.", "\u041C\u043D. \u0447. \u2014 funds (\u0441\u0440\u0435\u0434\u0441\u0442\u0432\u0430).", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "gain", "\u043F\u043E\u043B\u0443\u0447\u0430\u0442\u044C, \u043F\u0440\u0438\u043E\u0431\u0440\u0435\u0442\u0430\u0442\u044C; \u043F\u0440\u0438\u0440\u043E\u0441\u0442", "[\u0261e\u026An]", "Gain confidence by typing answers from memory.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "gap", "\u043F\u0440\u043E\u0431\u0435\u043B, \u0440\u0430\u0437\u0440\u044B\u0432", "[\u0261\xE6p]", "Close your vocabulary gap one topic at a time.", "Bridge the gap \u2014 \u0443\u0441\u0442\u0440\u0430\u043D\u0438\u0442\u044C \u0440\u0430\u0437\u0440\u044B\u0432.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "global", "\u0433\u043B\u043E\u0431\u0430\u043B\u044C\u043D\u044B\u0439, \u043C\u0438\u0440\u043E\u0432\u043E\u0439", "[\u02C8\u0261l\u0259\u028A.b\u0259l]", "English connects a global engineering community.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 globally.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "B1", "grant", "\u0433\u0440\u0430\u043D\u0442; \u043F\u0440\u0435\u0434\u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C", "[\u0261r\u0251\u02D0nt]", "Never grant admin rights without validation.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "growth", "\u0440\u043E\u0441\u0442, \u0440\u0430\u0437\u0432\u0438\u0442\u0438\u0435", "[\u0261r\u0259\u028A\u03B8]", "Track your weekly growth in learned entries.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 grow.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "guarantee", "\u0433\u0430\u0440\u0430\u043D\u0442\u0438\u044F; \u0433\u0430\u0440\u0430\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02CC\u0261\xE6r.\u0259n\u02C8ti\u02D0]", "No shortcut can guarantee instant mastery.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "guilty", "\u0432\u0438\u043D\u043E\u0432\u0430\u0442\u044B\u0439", "[\u02C8\u0261\u026Al.ti]", "Do not feel guilty about pausing on weekends.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: guilty of.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "harm", "\u0432\u0440\u0435\u0434; \u0432\u0440\u0435\u0434\u0438\u0442\u044C", "[h\u0251\u02D0m]", "Long cramming nights harm long-term retention.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 harmful.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "B1", "highlight", "\u043F\u043E\u0434\u0447\u0451\u0440\u043A\u0438\u0432\u0430\u0442\u044C; \u0432\u044B\u0434\u0435\u043B\u044F\u0442\u044C", "[\u02C8ha\u026A.la\u026At]", "Highlight the word inside its example sentence.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "honest", "\u0447\u0435\u0441\u0442\u043D\u044B\u0439", "[\u02C8\u0252n.\u026Ast]", "Be honest when grading your own flashcards.", "\u0411\u0443\u043A\u0432\u0430 h \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F!", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "ideal", "\u0438\u0434\u0435\u0430\u043B\u044C\u043D\u044B\u0439", "[a\u026A\u02C8d\u026A\u0259l]", "Ten cards per session is an ideal pace.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "image", "\u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435, \u043E\u0431\u0440\u0430\u0437", "[\u02C8\u026Am.\u026Ad\u0292]", "Link a new word to a clear mental image.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "immediate", "\u043D\u0435\u043C\u0435\u0434\u043B\u0435\u043D\u043D\u044B\u0439", "[\u026A\u02C8mi\u02D0.di.\u0259t]", "Immediate feedback fixes misconceptions fast.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 immediately.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "import", "\u0438\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C; \u0438\u043C\u043F\u043E\u0440\u0442", "[\u026Am\u02C8p\u0254\u02D0t]", "Import full frequency decks in seconds.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 export.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "income", "\u0434\u043E\u0445\u043E\u0434", "[\u02C8\u026An.k\u028Cm]", "Steady skills grow your future income.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "independent", "\u043D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u044B\u0439", "[\u02CC\u026An.d\u026A\u02C8pen.d\u0259nt]", "Keep business logic independent from SQL.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: independent of.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "individual", "\u043E\u0442\u0434\u0435\u043B\u044C\u043D\u044B\u0439; \u0447\u0435\u043B\u043E\u0432\u0435\u043A", "[\u02CC\u026An.d\u026A\u02C8v\u026Ad\u0292.u.\u0259l]", "Respect each individual learning rhythm.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "industry", "\u043E\u0442\u0440\u0430\u0441\u043B\u044C, \u043F\u0440\u043E\u043C\u044B\u0448\u043B\u0435\u043D\u043D\u043E\u0441\u0442\u044C", "[\u02C8\u026An.d\u0259.stri]", "Documentation drives the software industry.", "\u041C\u043D. \u0447. \u2014 industries.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "influence", "\u0432\u043B\u0438\u044F\u043D\u0438\u0435; \u0432\u043B\u0438\u044F\u0442\u044C", "[\u02C8\u026An.flu.\u0259ns]", "Good mentors positively influence young engineers.", "\u0421\u0443\u0449.: influence on; \u0433\u043B\u0430\u0433.: \u0431\u0435\u0437 on!", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "initial", "\u043F\u0435\u0440\u0432\u043E\u043D\u0430\u0447\u0430\u043B\u044C\u043D\u044B\u0439, \u043D\u0430\u0447\u0430\u043B\u044C\u043D\u044B\u0439", "[\u026A\u02C8n\u026A\u0283.\u0259l]", "Keep the initial seed script idempotent.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 initially.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "input", "\u0432\u0432\u043E\u0434, \u0432\u0445\u043E\u0434\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435", "[\u02C8\u026An.p\u028At]", "Always validate user input on the server.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 output.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "insist", "\u043D\u0430\u0441\u0442\u0430\u0438\u0432\u0430\u0442\u044C", "[\u026An\u02C8s\u026Ast]", "She insists on reading full examples aloud.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: insist on + -ing.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B1", "instance", "\u043F\u0440\u0438\u043C\u0435\u0440, \u044D\u043A\u0437\u0435\u043C\u043F\u043B\u044F\u0440", "[\u02C8\u026An.st\u0259ns]", "For instance, use cloze mode for verbs.", "For instance \u2014 \u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "intend", "\u043D\u0430\u043C\u0435\u0440\u0435\u0432\u0430\u0442\u044C\u0441\u044F", "[\u026An\u02C8tend]", "I intend to finish all B1 topics this month.", "Intend to + V1.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B1", "internal", "\u0432\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u0438\u0439", "[\u026An\u02C8t\u025C\u02D0.n\u0259l]", "Hide internal IDs from normal learners.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 external.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B1", "interval", "\u0438\u043D\u0442\u0435\u0440\u0432\u0430\u043B, \u043F\u0440\u043E\u043C\u0435\u0436\u0443\u0442\u043E\u043A", "[\u02C8\u026An.t\u0259.v\u0259l]", "SM-2 calculates the optimal review interval.", "\u041A\u043B\u044E\u0447\u0435\u0432\u043E\u0439 \u0442\u0435\u0440\u043C\u0438\u043D \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B1", "invest", "\u0432\u043A\u043B\u0430\u0434\u044B\u0432\u0430\u0442\u044C, \u0438\u043D\u0432\u0435\u0441\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u026An\u02C8vest]", "Invest ten quiet minutes every morning.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: invest in.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B1", "involve", "\u0432\u043A\u043B\u044E\u0447\u0430\u0442\u044C, \u0432\u043E\u0432\u043B\u0435\u043A\u0430\u0442\u044C", "[\u026An\u02C8v\u0252lv]", "Real fluency involves speaking, not just reading.", "\u041F\u043E\u0441\u043B\u0435 involve \u2014 \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 (-ing).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"]
];

// server/dal/catalog/enWordsB2Extra.ts
var EN_WORDS_B2_EXTRA = [
  ["en", "word", "B2", "abolish", "\u043E\u0442\u043C\u0435\u043D\u044F\u0442\u044C, \u0443\u043F\u0440\u0430\u0437\u0434\u043D\u044F\u0442\u044C", "[\u0259\u02C8b\u0252l.\u026A\u0283]", "Outdated rules should be abolished cleanly.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 abolition.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "absence", "\u043E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0438\u0435", "[\u02C8\xE6b.s\u0259ns]", "In the absence of tests, refactors feel risky.", "In the absence of \u2014 \u043F\u0440\u0438 \u043E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0438\u0438.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "absorb", "\u043F\u043E\u0433\u043B\u043E\u0449\u0430\u0442\u044C, \u0443\u0441\u0432\u0430\u0438\u0432\u0430\u0442\u044C", "[\u0259b\u02C8z\u0254\u02D0b]", "Short breaks help the brain absorb new terms.", "Be absorbed in \u2014 \u043F\u043E\u0433\u0440\u0443\u0436\u0451\u043D\u043D\u044B\u0439 \u0432.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "abundant", "\u043E\u0431\u0438\u043B\u044C\u043D\u044B\u0439, \u043C\u043D\u043E\u0433\u043E\u0447\u0438\u0441\u043B\u0435\u043D\u043D\u044B\u0439", "[\u0259\u02C8b\u028Cn.d\u0259nt]", "Real examples are abundant in open books.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 abundance.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "B2", "accumulate", "\u043D\u0430\u043A\u0430\u043F\u043B\u0438\u0432\u0430\u0442\u044C(\u0441\u044F)", "[\u0259\u02C8kju\u02D0.mj\u028A.le\u026At]", "Small daily reviews accumulate into real fluency.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 accumulation.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "accuracy", "\u0442\u043E\u0447\u043D\u043E\u0441\u0442\u044C", "[\u02C8\xE6k.j\u028A.r\u0259.si]", "Measure accuracy across every exercise mode.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "accuse", "\u043E\u0431\u0432\u0438\u043D\u044F\u0442\u044C", "[\u0259\u02C8kju\u02D0z]", "Do not accuse teammates before checking logs.", "Accuse sb of + N / -ing.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "confess", "\u043F\u0440\u0438\u0437\u043D\u0430\u0432\u0430\u0442\u044C\u0441\u044F", "[k\u0259n\u02C8fes]", "He had to confess that he missed the deadline.", "\u041F\u0435\u0440\u0435\u0445\u043E\u0434\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "acquire", "\u043F\u0440\u0438\u043E\u0431\u0440\u0435\u0442\u0430\u0442\u044C, \u0443\u0441\u0432\u0430\u0438\u0432\u0430\u0442\u044C", "[\u0259\u02C8kwa\u026A\u0259r]", "Children acquire grammar through repeated exposure.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 acquisition.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "adjacent", "\u0441\u043C\u0435\u0436\u043D\u044B\u0439, \u0441\u043E\u0441\u0435\u0434\u043D\u0438\u0439", "[\u0259\u02C8d\u0292e\u026A.s\u0259nt]", "Group adjacent topics together in one week.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: adjacent to.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "administer", "\u0443\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C, \u0430\u0434\u043C\u0438\u043D\u0438\u0441\u0442\u0440\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u0259d\u02C8m\u026An.\u026A.st\u0259r]", "Curators administer user roles and catalogs.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 administration.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "adverse", "\u043D\u0435\u0431\u043B\u0430\u0433\u043E\u043F\u0440\u0438\u044F\u0442\u043D\u044B\u0439", "[\u02C8\xE6d.v\u025C\u02D0s]", "Adverse habits like cramming weaken retention.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 averse (\u043D\u0435 \u0440\u0430\u0441\u043F\u043E\u043B\u043E\u0436\u0435\u043D\u043D\u044B\u0439).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "aesthetic", "\u044D\u0441\u0442\u0435\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439; \u044D\u0441\u0442\u0435\u0442\u0438\u043A\u0430", "[i\u02D0s\u02C8\u03B8et.\u026Ak]", "A calm washi aesthetic lowers visual fatigue.", "\u0421\u0443\u0449. \u043C\u043D. \u0447. \u2014 aesthetics.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "B2", "aggregate", "\u0430\u0433\u0440\u0435\u0433\u0438\u0440\u043E\u0432\u0430\u0442\u044C; \u0441\u043E\u0432\u043E\u043A\u0443\u043F\u043D\u044B\u0439", "[\u02C8\xE6\u0261.r\u026A.\u0261\u0259t]", "Aggregate weekly results inside the dashboard.", "\u0427\u0430\u0441\u0442\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D SQL \u0438 \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0438.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "align", "\u0432\u044B\u0440\u0430\u0432\u043D\u0438\u0432\u0430\u0442\u044C; \u0441\u043E\u0433\u043B\u0430\u0441\u043E\u0432\u044B\u0432\u0430\u0442\u044C", "[\u0259\u02C8la\u026An]", "Align every exercise with clear thesis goals.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: align with.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "allege", "\u0443\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0442\u044C (\u0431\u0435\u0437 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432)", "[\u0259\u02C8led\u0292]", "Always verify any claim that critics allege.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 allegedly.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "alter", "\u0438\u0437\u043C\u0435\u043D\u044F\u0442\u044C", "[\u02C8\u0254\u02D0l.t\u0259r]", "Never alter historical scores retroactively.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 altar (\u0430\u043B\u0442\u0430\u0440\u044C).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "amplify", "\u0443\u0441\u0438\u043B\u0438\u0432\u0430\u0442\u044C", "[\u02C8\xE6m.pl\u026A.fa\u026A]", "Audio cues amplify reading comprehension.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 amplification.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "analogy", "\u0430\u043D\u0430\u043B\u043E\u0433\u0438\u044F", "[\u0259\u02C8n\xE6l.\u0259.d\u0292i]", "A sharp analogy explains spacing instantly.", "Draw an analogy.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "anticipate", "\u043F\u0440\u0435\u0434\u0432\u0438\u0434\u0435\u0442\u044C, \u043E\u0436\u0438\u0434\u0430\u0442\u044C", "[\xE6n\u02C8t\u026As.\u026A.pe\u026At]", "Anticipate edge cases in CSV parsing.", "\u041F\u043E\u0441\u043B\u0435 anticipate \u2014 \u0433\u0435\u0440\u0443\u043D\u0434\u0438\u0439 (-ing).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "archive", "\u0430\u0440\u0445\u0438\u0432; \u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8\u0251\u02D0.ka\u026Av]", "Archive old notes without losing history.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "assert", "\u0443\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0442\u044C, \u043E\u0442\u0441\u0442\u0430\u0438\u0432\u0430\u0442\u044C", "[\u0259\u02C8s\u025C\u02D0t]", "Unit tests assert exact expected counts.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 assertion.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "asset", "\u0430\u043A\u0442\u0438\u0432, \u0446\u0435\u043D\u043D\u043E\u0441\u0442\u044C", "[\u02C8\xE6s.et]", "Clear writing is a career-long asset.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 liability.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "assign", "\u043D\u0430\u0437\u043D\u0430\u0447\u0430\u0442\u044C, \u043F\u0440\u0438\u0441\u0432\u0430\u0438\u0432\u0430\u0442\u044C", "[\u0259\u02C8sa\u026An]", "Assign each word to a practical theme.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 assignment.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "assumption", "\u043F\u0440\u0435\u0434\u043F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435, \u0434\u043E\u043F\u0443\u0449\u0435\u043D\u0438\u0435", "[\u0259\u02C8s\u028Cmp.\u0283\u0259n]", "Test every assumption with real users.", "Make an assumption.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "assure", "\u0437\u0430\u0432\u0435\u0440\u044F\u0442\u044C, \u0443\u0431\u0435\u0436\u0434\u0430\u0442\u044C", "[\u0259\u02C8\u0283\u028A\u0259r]", "We can assure safe handling of passwords.", "Assure sb that...", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "attain", "\u0434\u043E\u0441\u0442\u0438\u0433\u0430\u0442\u044C", "[\u0259\u02C8te\u026An]", "Learners attain fluency through active output.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 achieve.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "attribute", "\u043F\u0440\u0438\u043F\u0438\u0441\u044B\u0432\u0430\u0442\u044C; \u0430\u0442\u0440\u0438\u0431\u0443\u0442", "[\u0259\u02C8tr\u026Ab.ju\u02D0t]", "Attribute success to daily spacing, not luck.", "Attribute sth to sb/sth.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "audit", "\u0430\u0443\u0434\u0438\u0442; \u043F\u0440\u043E\u0432\u0435\u0440\u044F\u0442\u044C", "[\u02C8\u0254\u02D0.d\u026At]", "Audit the catalog for typos and duplicates.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "authentic", "\u043F\u043E\u0434\u043B\u0438\u043D\u043D\u044B\u0439, \u0430\u0443\u0442\u0435\u043D\u0442\u0438\u0447\u043D\u044B\u0439", "[\u0254\u02D0\u02C8\u03B8en.t\u026Ak]", "Practice with authentic sentences, not drills.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 authenticity.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "B2", "autonomous", "\u0430\u0432\u0442\u043E\u043D\u043E\u043C\u043D\u044B\u0439, \u0441\u0430\u043C\u043E\u0441\u0442\u043E\u044F\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[\u0254\u02D0\u02C8t\u0252n.\u0259.m\u0259s]", "Autonomous learners manage their own decks.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 autonomy.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "fallback", "\u0440\u0435\u0437\u0435\u0440\u0432\u043D\u044B\u0439 \u0432\u0430\u0440\u0438\u0430\u043D\u0442", "[\u02C8f\u0254\u02D0l.b\xE6k]", "Keep a reliable fallback for the live demo.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "baseline", "\u0431\u0430\u0437\u043E\u0432\u044B\u0439 \u0443\u0440\u043E\u0432\u0435\u043D\u044C, \u043E\u0440\u0438\u0435\u043D\u0442\u0438\u0440", "[\u02C8be\u026As.la\u026An]", "Save a baseline score before changing modes.", "\u0427\u0430\u0441\u0442\u043E \u0432 \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0435 \u0438 \u043D\u0430\u0443\u043A\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "batch", "\u043F\u0430\u043A\u0435\u0442, \u043F\u0430\u0440\u0442\u0438\u044F", "[b\xE6t\u0283]", "Import words in one atomic database batch.", "Batch processing.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "throughput", "\u043F\u0440\u043E\u043F\u0443\u0441\u043A\u043D\u0430\u044F \u0441\u043F\u043E\u0441\u043E\u0431\u043D\u043E\u0441\u0442\u044C", "[\u02C8\u03B8ru\u02D0.p\u028At]", "Batch transactions raise CSV import throughput.", "\u0418\u043D\u0436\u0435\u043D\u0435\u0440\u043D\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "beneficial", "\u043F\u043E\u043B\u0435\u0437\u043D\u044B\u0439, \u0431\u043B\u0430\u0433\u043E\u043F\u0440\u0438\u044F\u0442\u043D\u044B\u0439", "[\u02CCben.\u026A\u02C8f\u026A\u0283.\u0259l]", "Mixed practice is beneficial for long recall.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: beneficial to / for.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "broaden", "\u0440\u0430\u0441\u0448\u0438\u0440\u044F\u0442\u044C", "[\u02C8br\u0254\u02D0.d\u0259n]", "Broaden your lexicon with classic essays.", "Broaden one\u2019s horizons.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "buffer", "\u0431\u0443\u0444\u0435\u0440; \u0441\u043C\u044F\u0433\u0447\u0430\u0442\u044C", "[\u02C8b\u028Cf.\u0259r]", "Keep a time buffer before your thesis deadline.", "\u0422\u0430\u043A\u0436\u0435 \u0431\u0443\u0444\u0435\u0440 \u043F\u0430\u043C\u044F\u0442\u0438 \u0432 IT.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "burden", "\u0431\u0440\u0435\u043C\u044F, \u043D\u0430\u0433\u0440\u0443\u0437\u043A\u0430", "[\u02C8b\u025C\u02D0.d\u0259n]", "Pagination lifts the rendering burden off React.", "Ease the burden.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "capability", "\u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u044C, \u0441\u043F\u043E\u0441\u043E\u0431\u043D\u043E\u0441\u0442\u044C", "[\u02CCke\u026A.p\u0259\u02C8b\u026Al.\u0259.ti]", "Add new capabilities only after testing core ones.", "\u041C\u043D. \u0447. \u2014 capabilities.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "catalyst", "\u043A\u0430\u0442\u0430\u043B\u0438\u0437\u0430\u0442\u043E\u0440", "[\u02C8k\xE6t.\u0259l.\u026Ast]", "Friendly duels act as a catalyst for review.", "\u041F\u0435\u0440\u0435\u043D. \u2014 \u0442\u043E\u043B\u0447\u043E\u043A \u043A \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044E.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "cautious", "\u043E\u0441\u0442\u043E\u0440\u043E\u0436\u043D\u044B\u0439", "[\u02C8k\u0254\u02D0.\u0283\u0259s]", "Be cautious with destructive delete buttons.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 caution.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "cease", "\u043F\u0440\u0435\u043A\u0440\u0430\u0449\u0430\u0442\u044C(\u0441\u044F)", "[si\u02D0s]", "Never cease reading outside your specialty.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0441\u0438\u043D\u043E\u043D\u0438\u043C stop.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "cite", "\u0446\u0438\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u0441\u0441\u044B\u043B\u0430\u0442\u044C\u0441\u044F \u043D\u0430", "[sa\u026At]", "Cite open frequency lists inside your thesis.", "\u041E\u043C\u043E\u0444\u043E\u043D site / sight.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "clarity", "\u044F\u0441\u043D\u043E\u0441\u0442\u044C, \u0447\u0451\u0442\u043A\u043E\u0441\u0442\u044C", "[\u02C8kl\xE6r.\u0259.ti]", "Write explanations with clarity and precision.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "classify", "\u043A\u043B\u0430\u0441\u0441\u0438\u0444\u0438\u0446\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8kl\xE6s.\u026A.fa\u026A]", "Classify entries by topic and CEFR level.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 classification.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "clause", "\u043F\u0440\u0438\u0434\u0430\u0442\u043E\u0447\u043D\u043E\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435; \u043F\u0443\u043D\u043A\u0442", "[kl\u0254\u02D0z]", "Separate each main clause with clear punctuation.", "\u0422\u0435\u0440\u043C\u0438\u043D \u0433\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0438 \u0438 \u043F\u0440\u0430\u0432\u0430.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "collaborate", "\u0441\u043E\u0442\u0440\u0443\u0434\u043D\u0438\u0447\u0430\u0442\u044C", "[k\u0259\u02C8l\xE6b.\u0259.re\u026At]", "Students collaborate in live WebSocket arenas.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: collaborate with.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "collocation", "\u0443\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u043E\u0435 \u0441\u043B\u043E\u0432\u043E\u0441\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435", "[\u02CCk\u0252l.\u0259\u02C8ke\u026A.\u0283\u0259n]", "Note each useful collocation like make a decision.", "\u041A\u043B\u044E\u0447\u0435\u0432\u043E\u0439 \u043B\u0438\u043D\u0433\u0432\u0438\u0441\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0442\u0435\u0440\u043C\u0438\u043D.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "commence", "\u043D\u0430\u0447\u0438\u043D\u0430\u0442\u044C(\u0441\u044F) (\u0444\u043E\u0440\u043C.)", "[k\u0259\u02C8mens]", "Oral defenses commence early in June.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0441\u0438\u043D\u043E\u043D\u0438\u043C begin.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "regression", "\u0440\u0435\u0433\u0440\u0435\u0441\u0441\u0438\u044F", "[r\u026A\u02C8\u0261re\u0283.\u0259n]", "Automated tests catch every regression before deployment.", "\u0427\u0430\u0441\u0442\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u043A\u0438 \u0438 \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0438.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "complement", "\u0434\u043E\u043F\u043E\u043B\u043D\u044F\u0442\u044C", "[\u02C8k\u0252m.pl\u026A.ment]", "Cloze tasks complement classic flashcards well.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 compliment (\u043A\u043E\u043C\u043F\u043B\u0438\u043C\u0435\u043D\u0442)!", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "comply", "\u0441\u043E\u0431\u043B\u044E\u0434\u0430\u0442\u044C, \u043F\u043E\u0434\u0447\u0438\u043D\u044F\u0442\u044C\u0441\u044F", "[k\u0259m\u02C8pla\u026A]", "Services must comply with privacy rules.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: comply with.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "comprise", "\u0432\u043A\u043B\u044E\u0447\u0430\u0442\u044C, \u0441\u043E\u0441\u0442\u043E\u044F\u0442\u044C \u0438\u0437", "[k\u0259m\u02C8pra\u026Az]", "The platform comprises three distinct layers.", "\u0411\u0415\u0417 \u043F\u0440\u0435\u0434\u043B\u043E\u0433\u0430 of \u0432 \u0430\u043A\u0442\u0438\u0432\u0435!", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "conceal", "\u0441\u043A\u0440\u044B\u0432\u0430\u0442\u044C", "[k\u0259n\u02C8si\u02D0l]", "Conceal the target word inside a real sentence.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 reveal.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "concede", "\u043F\u0440\u0438\u0437\u043D\u0430\u0432\u0430\u0442\u044C, \u0443\u0441\u0442\u0443\u043F\u0430\u0442\u044C", "[k\u0259n\u02C8si\u02D0d]", "Critics concede the interface looks calm.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 concession.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "conceive", "\u0437\u0430\u0434\u0443\u043C\u044B\u0432\u0430\u0442\u044C, \u043F\u0440\u0435\u0434\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C", "[k\u0259n\u02C8si\u02D0v]", "Conceive simple workflows before adding toggles.", "Conceive of \u2014 \u0432\u043E\u043E\u0431\u0440\u0430\u0436\u0430\u0442\u044C.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "concurrent", "\u043E\u0434\u043D\u043E\u0432\u0440\u0435\u043C\u0435\u043D\u043D\u044B\u0439, \u043F\u0430\u0440\u0430\u043B\u043B\u0435\u043B\u044C\u043D\u044B\u0439", "[k\u0259n\u02C8k\u028Cr.\u0259nt]", "Handle concurrent sockets without blocking.", "\u0427\u0430\u0441\u0442\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D Node.js.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "condense", "\u0441\u0436\u0438\u043C\u0430\u0442\u044C, \u0441\u043E\u043A\u0440\u0430\u0449\u0430\u0442\u044C", "[k\u0259n\u02C8dens]", "Condense long rules into two crisp lines.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 expand.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "configure", "\u043D\u0430\u0441\u0442\u0440\u0430\u0438\u0432\u0430\u0442\u044C", "[k\u0259n\u02C8f\u026A\u0261.\u0259r]", "Configure session size and quiz direction first.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 configuration.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "conform", "\u0441\u043E\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C", "[k\u0259n\u02C8f\u0254\u02D0m]", "Uploaded rows must conform to CSV headers.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: conform to.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "confront", "\u0441\u0442\u0430\u043B\u043A\u0438\u0432\u0430\u0442\u044C\u0441\u044F, \u043F\u0440\u043E\u0442\u0438\u0432\u043E\u0441\u0442\u043E\u044F\u0442\u044C", "[k\u0259n\u02C8fr\u028Cnt]", "Confront tricky grammar instead of skipping it.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 confrontation.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "consensus", "\u043A\u043E\u043D\u0441\u0435\u043D\u0441\u0443\u0441, \u043E\u0431\u0449\u0435\u0435 \u0441\u043E\u0433\u043B\u0430\u0441\u0438\u0435", "[k\u0259n\u02C8sen.s\u0259s]", "Linguists share consensus on frequency cores.", "Reach a consensus.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "conserve", "\u0431\u0435\u0440\u0435\u0447\u044C, \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0442\u044C", "[k\u0259n\u02C8s\u025C\u02D0v]", "Conserve cognitive energy with short rounds.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 conservation.", "\u041F\u0440\u0438\u0440\u043E\u0434\u0430 \u0438 \u0441\u0440\u0435\u0434\u0430"],
  ["en", "word", "B2", "considerable", "\u0437\u043D\u0430\u0447\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[k\u0259n\u02C8s\u026Ad.\u0259r.\u0259.b\u0259l]", "A considerable gain appears after two weeks.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 considerate (\u0432\u043D\u0438\u043C\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "consistency", "\u043F\u043E\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C, \u0441\u043E\u0433\u043B\u0430\u0441\u043E\u0432\u0430\u043D\u043D\u043E\u0441\u0442\u044C", "[k\u0259n\u02C8s\u026As.t\u0259n.si]", "Consistency beats intensity in language study.", "\u041E\u0442 \u043F\u0440\u0438\u043B. consistent.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "cement", "\u0437\u0430\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C, \u0443\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C", "[s\u026A\u02C8ment]", "Evening reviews cement what you studied earlier.", "\u0413\u043B\u0430\u0433\u043E\u043B \u0432 \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u043D\u043E\u043C \u0438 \u043F\u0440\u044F\u043C\u043E\u043C \u0441\u043C\u044B\u0441\u043B\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "constitute", "\u0441\u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C, \u043E\u0431\u0440\u0430\u0437\u043E\u0432\u044B\u0432\u0430\u0442\u044C", "[\u02C8k\u0252n.st\u026A.tju\u02D0t]", "Core lemmas constitute most everyday English.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 constitution.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "consult", "\u043A\u043E\u043D\u0441\u0443\u043B\u044C\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C\u0441\u044F, \u043E\u0431\u0440\u0430\u0449\u0430\u0442\u044C\u0441\u044F \u043A", "[k\u0259n\u02C8s\u028Clt]", "Consult a dictionary when nuance feels subtle.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 consultation.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "contradict", "\u043F\u0440\u043E\u0442\u0438\u0432\u043E\u0440\u0435\u0447\u0438\u0442\u044C", "[\u02CCk\u0252n.tr\u0259\u02C8d\u026Akt]", "Ensure examples never contradict the rule.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 contradiction.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "convey", "\u043F\u0435\u0440\u0435\u0434\u0430\u0432\u0430\u0442\u044C (\u043C\u044B\u0441\u043B\u044C, \u0447\u0443\u0432\u0441\u0442\u0432\u043E)", "[k\u0259n\u02C8ve\u026A]", "Idioms convey tone faster than literal words.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 express.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "profiler", "\u043F\u0440\u043E\u0444\u0430\u0439\u043B\u0435\u0440", "[\u02C8pr\u0259\u028A.fa\u026A.l\u0259r]", "Use a profiler to inspect slow database queries.", "\u0418\u043D\u0436\u0435\u043D\u0435\u0440\u043D\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "correspond", "\u0441\u043E\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C; \u043F\u0435\u0440\u0435\u043F\u0438\u0441\u044B\u0432\u0430\u0442\u044C\u0441\u044F", "[\u02CCk\u0252r.\u026A\u02C8sp\u0252nd]", "Each column must correspond to one field.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: correspond to / with.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "counterpart", "\u0430\u043D\u0430\u043B\u043E\u0433, \u043A\u043E\u043B\u043B\u0435\u0433\u0430, \u0432\u0438\u0437\u0430\u0432\u0438", "[\u02C8ka\u028An.t\u0259.p\u0251\u02D0t]", "Test each API route with its UI counterpart.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "coverage", "\u043E\u0445\u0432\u0430\u0442, \u043F\u043E\u043A\u0440\u044B\u0442\u0438\u0435", "[\u02C8k\u028Cv.\u0259r.\u026Ad\u0292]", "Track vocabulary coverage by CEFR level.", "Test coverage / level coverage.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "credible", "\u0437\u0430\u0441\u043B\u0443\u0436\u0438\u0432\u0430\u044E\u0449\u0438\u0439 \u0434\u043E\u0432\u0435\u0440\u0438\u044F", "[\u02C8kred.\u0259.b\u0259l]", "Use credible corpora when checking word ranks.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 incredible.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "critique", "\u043A\u0440\u0438\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0440\u0430\u0437\u0431\u043E\u0440", "[kr\u026A\u02C8ti\u02D0k]", "Critique the rendered interface honestly.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "cultivate", "\u0440\u0430\u0437\u0432\u0438\u0432\u0430\u0442\u044C, \u043A\u0443\u043B\u044C\u0442\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8k\u028Cl.t\u026A.ve\u026At]", "Cultivate curiosity about how idioms evolve.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 cultivation.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "cumulative", "\u043D\u0430\u043A\u043E\u043F\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u0441\u043E\u0432\u043E\u043A\u0443\u043F\u043D\u044B\u0439", "[\u02C8kju\u02D0.mj\u028A.l\u0259.t\u026Av]", "Mastery reflects cumulative practice over months.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "curate", "\u043E\u0442\u0431\u0438\u0440\u0430\u0442\u044C, \u043A\u0443\u0440\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[kj\u028A\u0259\u02C8re\u026At]", "Curate high-frequency terms with real examples.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 curator.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "deduce", "\u0434\u0435\u043B\u0430\u0442\u044C \u0432\u044B\u0432\u043E\u0434, \u0432\u044B\u0432\u043E\u0434\u0438\u0442\u044C", "[d\u026A\u02C8dju\u02D0s]", "Deduce missing words using grammar clues.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 deduction.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "defect", "\u0434\u0435\u0444\u0435\u043A\u0442, \u043D\u0435\u0434\u043E\u0441\u0442\u0430\u0442\u043E\u043A", "[\u02C8di\u02D0.fekt]", "Log each visual defect and patch it cleanly.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 defective.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "defer", "\u043E\u0442\u043A\u043B\u0430\u0434\u044B\u0432\u0430\u0442\u044C", "[d\u026A\u02C8f\u025C\u02D0r]", "Defer rare slang until core words stick.", "\u0423\u0434\u0432\u043E\u0435\u043D\u0438\u0435 r: deferred.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "definitive", "\u043E\u043A\u043E\u043D\u0447\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u044D\u0442\u0430\u043B\u043E\u043D\u043D\u044B\u0439", "[d\u026A\u02C8f\u026An.\u026A.t\u026Av]", "No single static file is a definitive dictionary.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 definite.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "deliberate", "\u043D\u0430\u043C\u0435\u0440\u0435\u043D\u043D\u044B\u0439; \u043E\u0431\u0434\u0443\u043C\u0430\u043D\u043D\u044B\u0439", "[d\u026A\u02C8l\u026Ab.\u0259r.\u0259t]", "Deliberate practice focuses on weak items.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 deliberately.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "depict", "\u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0430\u0442\u044C, \u043E\u043F\u0438\u0441\u044B\u0432\u0430\u0442\u044C", "[d\u026A\u02C8p\u026Akt]", "Charts depict weekly accuracy trends clearly.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 depiction.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "deployable", "\u0433\u043E\u0442\u043E\u0432\u044B\u0439 \u043A \u0440\u0430\u0437\u0432\u0451\u0440\u0442\u044B\u0432\u0430\u043D\u0438\u044E", "[d\u026A\u02C8pl\u0254\u026A.\u0259.b\u0259l]", "Docker keeps the thesis deployable anywhere.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "deter", "\u0443\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0442\u044C, \u043E\u0442\u043F\u0443\u0433\u0438\u0432\u0430\u0442\u044C", "[d\u026A\u02C8t\u025C\u02D0r]", "Do not let dense pages deter new learners.", "Deter sb from + -ing.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "deviate", "\u043E\u0442\u043A\u043B\u043E\u043D\u044F\u0442\u044C\u0441\u044F", "[\u02C8di\u02D0.vi.e\u026At]", "Avoid letting modules deviate from conventions.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: deviate from.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "devise", "\u043F\u0440\u0438\u0434\u0443\u043C\u044B\u0432\u0430\u0442\u044C, \u0440\u0430\u0437\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u0442\u044C", "[d\u026A\u02C8va\u026Az]", "Devise a fair grading scale for typing typos.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 device (\u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u043E)!", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "diagnose", "\u0434\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02CCda\u026A.\u0259\u0261\u02C8n\u0259\u028Az]", "Diagnose weak prepositions via error history.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 diagnosis.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "differentiate", "\u0440\u0430\u0437\u043B\u0438\u0447\u0430\u0442\u044C, \u0434\u0438\u0444\u0444\u0435\u0440\u0435\u043D\u0446\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02CCd\u026Af.\u0259r\u02C8en.\u0283i.e\u026At]", "Differentiate words from full grammar patterns.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: differentiate between.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "dilemma", "\u0434\u0438\u043B\u0435\u043C\u043C\u0430, \u0442\u0440\u0443\u0434\u043D\u044B\u0439 \u0432\u044B\u0431\u043E\u0440", "[d\u026A\u02C8lem.\u0259]", "Balancing depth and speed is a classic dilemma.", "Face a dilemma.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "dimension", "\u0438\u0437\u043C\u0435\u0440\u0435\u043D\u0438\u0435, \u0433\u0440\u0430\u043D\u044C", "[da\u026A\u02C8men.\u0283\u0259n]", "Context adds a third dimension to flashcards.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 dimensional.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "discard", "\u043E\u0442\u0431\u0440\u0430\u0441\u044B\u0432\u0430\u0442\u044C, \u0443\u0434\u0430\u043B\u044F\u0442\u044C", "[d\u026A\u02C8sk\u0251\u02D0d]", "Discard duplicate rows safely during import.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 retain.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "disclose", "\u0440\u0430\u0441\u043A\u0440\u044B\u0432\u0430\u0442\u044C, \u0441\u043E\u043E\u0431\u0449\u0430\u0442\u044C", "[d\u026A\u02C8skl\u0259\u028Az]", "Never disclose secrets inside client bundles.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 disclosure.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "discourse", "\u0434\u0438\u0441\u043A\u0443\u0440\u0441, \u0440\u0430\u0441\u0441\u0443\u0436\u0434\u0435\u043D\u0438\u0435", "[\u02C8d\u026As.k\u0254\u02D0s]", "C1 discourse relies on subtle linking words.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "discrepancy", "\u0440\u0430\u0441\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u0435, \u043D\u0435\u0441\u043E\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0438\u0435", "[d\u026A\u02C8skrep.\u0259n.si]", "QA tests flag any count discrepancy early.", "\u041C\u043D. \u0447. \u2014 discrepancies.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "disrupt", "\u043D\u0430\u0440\u0443\u0448\u0430\u0442\u044C, \u0441\u0440\u044B\u0432\u0430\u0442\u044C", "[d\u026As\u02C8r\u028Cpt]", "Strict timeouts stop hangs that disrupt tests.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 disruption.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "distort", "\u0438\u0441\u043A\u0430\u0436\u0430\u0442\u044C", "[d\u026A\u02C8st\u0254\u02D0t]", "Bad distractors distort quiz accuracy metrics.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 distortion.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "distractor", "\u0432\u0430\u0440\u0438\u0430\u043D\u0442-\u0434\u0438\u0441\u0442\u0440\u0430\u043A\u0442\u043E\u0440 (\u0432 \u0442\u0435\u0441\u0442\u0435)", "[d\u026A\u02C8str\xE6k.t\u0259r]", "Pair every quiz word with plausible distractors.", "\u041A\u043B\u044E\u0447\u0435\u0432\u043E\u0439 \u0442\u0435\u0440\u043C\u0438\u043D \u0442\u0435\u0441\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u044F.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "diverse", "\u0440\u0430\u0437\u043D\u043E\u043E\u0431\u0440\u0430\u0437\u043D\u044B\u0439", "[da\u026A\u02C8v\u025C\u02D0s]", "Practice with diverse sentence structures.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 diversity.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "B2", "domain", "\u043E\u0431\u043B\u0430\u0441\u0442\u044C, \u0434\u043E\u043C\u0435\u043D", "[d\u0259\u028A\u02C8me\u026An]", "Import custom terms for any technical domain.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "durable", "\u0434\u043E\u043B\u0433\u043E\u0432\u0435\u0447\u043D\u044B\u0439, \u043F\u0440\u043E\u0447\u043D\u044B\u0439", "[\u02C8dj\u028A\u0259.r\u0259.b\u0259l]", "Durable learning comes from spaced testing.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 durability.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "dynamic", "\u0434\u0438\u043D\u0430\u043C\u0438\u0447\u0435\u0441\u043A\u0438\u0439", "[da\u026A\u02C8n\xE6m.\u026Ak]", "Dynamic filtering updates counts immediately.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 static.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "eligible", "\u043F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0438\u0439, \u0438\u043C\u0435\u044E\u0449\u0438\u0439 \u043F\u0440\u0430\u0432\u043E", "[\u02C8el.\u026A.d\u0292\u0259.b\u0259l]", "Show how many cards are eligible for import.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: eligible for.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "embed", "\u0432\u0441\u0442\u0440\u0430\u0438\u0432\u0430\u0442\u044C", "[\u026Am\u02C8bed]", "Embed audio playback right beside each term.", "\u0423\u0434\u0432\u043E\u0435\u043D\u0438\u0435 d: embedded.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "emerge", "\u0432\u043E\u0437\u043D\u0438\u043A\u0430\u0442\u044C, \u043F\u0440\u043E\u044F\u0432\u043B\u044F\u0442\u044C\u0441\u044F", "[\u026A\u02C8m\u025C\u02D0d\u0292]", "Patterns emerge once you read ten articles.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 emergence.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "empirical", "\u044D\u043C\u043F\u0438\u0440\u0438\u0447\u0435\u0441\u043A\u0438\u0439, \u043E\u043F\u044B\u0442\u043D\u044B\u0439", "[\u026Am\u02C8p\u026Ar.\u026A.k\u0259l]", "Back thesis claims with empirical test metrics.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "encode", "\u043A\u043E\u0434\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u026An\u02C8k\u0259\u028Ad]", "Encode CSV exports in UTF-8 with BOM.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 decode.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "endure", "\u0432\u044B\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0442\u044C, \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0442\u044C\u0441\u044F", "[\u026An\u02C8dj\u028A\u0259r]", "Well-tested schemas endure future updates.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 endurance.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "entail", "\u0432\u043B\u0435\u0447\u044C \u0437\u0430 \u0441\u043E\u0431\u043E\u0439", "[\u026An\u02C8te\u026Al]", "Fluent reading entails knowing collocations.", "\u041F\u0435\u0440\u0435\u0445\u043E\u0434\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "equate", "\u043F\u0440\u0438\u0440\u0430\u0432\u043D\u0438\u0432\u0430\u0442\u044C", "[\u026A\u02C8kwe\u026At]", "Never equate passive recognition with fluency.", "Equate A with B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "equivalent", "\u044D\u043A\u0432\u0438\u0432\u0430\u043B\u0435\u043D\u0442\u043D\u044B\u0439; \u044D\u043A\u0432\u0438\u0432\u0430\u043B\u0435\u043D\u0442", "[\u026A\u02C8kw\u026Av.\u0259l.\u0259nt]", "Provide a natural Russian equivalent first.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: equivalent to.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "erroneous", "\u043E\u0448\u0438\u0431\u043E\u0447\u043D\u044B\u0439", "[\u026A\u02C8r\u0259\u028A.ni.\u0259s]", "Reject erroneous rows without aborting valid ones.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0441\u0438\u043D\u043E\u043D\u0438\u043C wrong.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "evolve", "\u0440\u0430\u0437\u0432\u0438\u0432\u0430\u0442\u044C\u0441\u044F, \u044D\u0432\u043E\u043B\u044E\u0446\u0438\u043E\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u026A\u02C8v\u0252lv]", "Vocabulary lists evolve as technology shifts.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 evolution.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "exempt", "\u043E\u0441\u0432\u043E\u0431\u043E\u0436\u0434\u0451\u043D\u043D\u044B\u0439", "[\u026A\u0261\u02C8zempt]", "No module is exempt from type checking.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: exempt from.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "exhaustive", "\u0438\u0441\u0447\u0435\u0440\u043F\u044B\u0432\u0430\u044E\u0449\u0438\u0439", "[\u026A\u0261\u02C8z\u0254\u02D0.st\u026Av]", "Run exhaustive tests across every catalog row.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 exhausted (\u0438\u0437\u043C\u043E\u0436\u0434\u0451\u043D\u043D\u044B\u0439).", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "extract", "\u0438\u0437\u0432\u043B\u0435\u043A\u0430\u0442\u044C; \u043E\u0442\u0440\u044B\u0432\u043E\u043A", "[\u026Ak\u02C8str\xE6kt]", "Extract words from a real technical paper.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 \u0443\u0434\u0430\u0440\u0435\u043D\u0438\u0435 \u043D\u0430 1-\u0439 \u0441\u043B\u043E\u0433.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "factual", "\u0444\u0430\u043A\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439, \u043E\u0441\u043D\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u043D\u0430 \u0444\u0430\u043A\u0442\u0430\u0445", "[\u02C8f\xE6k.t\u0283u.\u0259l]", "Keep explanations factual and concise.", "\u041E\u0442 \u0441\u0443\u0449. fact.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "fatigue", "\u0443\u0441\u0442\u0430\u043B\u043E\u0441\u0442\u044C, \u0443\u0442\u043E\u043C\u043B\u0435\u043D\u0438\u0435", "[f\u0259\u02C8ti\u02D0\u0261]", "Soft paper tones reduce eye fatigue.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "B2", "iteration", "\u0438\u0442\u0435\u0440\u0430\u0446\u0438\u044F", "[\u02CC\u026At.\u0259\u02C8re\u026A.\u0283\u0259n]", "Each review iteration sharpens recall accuracy.", "\u0422\u0435\u0440\u043C\u0438\u043D \u043F\u0435\u0434\u0430\u0433\u043E\u0433\u0438\u043A\u0438 \u0438 \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u043A\u0438.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "finite", "\u043A\u043E\u043D\u0435\u0447\u043D\u044B\u0439, \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u043D\u044B\u0439", "[\u02C8fa\u026A.na\u026At]", "Treat every review round as a finite sprint.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 infinite.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "fluctuate", "\u043A\u043E\u043B\u0435\u0431\u0430\u0442\u044C\u0441\u044F, \u043C\u0435\u043D\u044F\u0442\u044C\u0441\u044F", "[\u02C8fl\u028Ck.t\u0283u.e\u026At]", "Daily scores fluctuate while tackling harder tiers.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 fluctuation.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "forecast", "\u043F\u0440\u043E\u0433\u043D\u043E\u0437; \u043F\u0440\u043E\u0433\u043D\u043E\u0437\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8f\u0254\u02D0.k\u0251\u02D0st]", "Forecast next week\u2019s due review count.", "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439: forecast \u2013 forecast.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "formulate", "\u0444\u043E\u0440\u043C\u0443\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8f\u0254\u02D0.mj\u028A.le\u026At]", "Formulate clear acceptance checks before coding.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 formulation.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "foster", "\u0441\u043F\u043E\u0441\u043E\u0431\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C, \u043F\u043E\u043E\u0449\u0440\u044F\u0442\u044C", "[\u02C8f\u0252s.t\u0259r]", "Cloze modes foster genuine reading fluency.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 encourage / promote.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "fragile", "\u0445\u0440\u0443\u043F\u043A\u0438\u0439, \u043D\u0435\u043D\u0430\u0434\u0451\u0436\u043D\u044B\u0439", "[\u02C8fr\xE6d\u0292.a\u026Al]", "Replace fragile timers with explicit controls.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 robust.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "frequency", "\u0447\u0430\u0441\u0442\u043E\u0442\u0430, \u0447\u0430\u0441\u0442\u043E\u0442\u043D\u043E\u0441\u0442\u044C", "[\u02C8fri\u02D0.kw\u0259n.si]", "Sort core words by real-world frequency.", "High-frequency words.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "functional", "\u0444\u0443\u043D\u043A\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u0439", "[\u02C8f\u028C\u014Bk.\u0283\u0259n.\u0259l]", "Verify every functional requirement in turn.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 non-functional.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "fundamental", "\u0444\u0443\u043D\u0434\u0430\u043C\u0435\u043D\u0442\u0430\u043B\u044C\u043D\u044B\u0439", "[\u02CCf\u028Cn.d\u0259\u02C8men.t\u0259l]", "Separation of concerns is fundamental here.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 fundamentals.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "gauge", "\u0438\u0437\u043C\u0435\u0440\u044F\u0442\u044C, \u043E\u0446\u0435\u043D\u0438\u0432\u0430\u0442\u044C", "[\u0261e\u026Ad\u0292]", "Gauge readiness using mixed typing rounds.", "\u0422\u0440\u0443\u0434\u043D\u043E\u0435 \u043D\u0430\u043F\u0438\u0441\u0430\u043D\u0438\u0435: g-a-u-g-e!", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "generalize", "\u043E\u0431\u043E\u0431\u0449\u0430\u0442\u044C", "[\u02C8d\u0292en.\u0259r.\u0259l.a\u026Az]", "Avoid rules that generalize too broadly.", "\u0411\u0440\u0438\u0442.: generalise.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "generic", "\u043E\u0431\u0449\u0438\u0439, \u0443\u043D\u0438\u0432\u0435\u0440\u0441\u0430\u043B\u044C\u043D\u044B\u0439", "[d\u0292\u0259\u02C8ner.\u026Ak]", "Prefer specific examples over generic fillers.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 specific.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "glimpse", "\u0431\u0435\u0433\u043B\u044B\u0439 \u0432\u0437\u0433\u043B\u044F\u0434", "[\u0261l\u026Amps]", "Catch a glimpse of daily trends on the home page.", "Catch a glimpse of.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "grasp", "\u043F\u043E\u0441\u0442\u0438\u0433\u0430\u0442\u044C, \u0441\u0445\u0432\u0430\u0442\u044B\u0432\u0430\u0442\u044C", "[\u0261r\u0251\u02D0sp]", "Grasp the pattern before memorizing variants.", "Have a firm grasp of.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "guideline", "\u0440\u0443\u043A\u043E\u0432\u043E\u0434\u0441\u0442\u0432\u043E, \u043F\u0440\u0430\u0432\u0438\u043B\u043E", "[\u02C8\u0261a\u026Ad.la\u026An]", "Follow strict naming guidelines across files.", "\u0427\u0430\u0449\u0435 \u0432\u043E \u043C\u043D. \u0447. \u2014 guidelines.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "hazard", "\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C, \u0440\u0438\u0441\u043A", "[\u02C8h\xE6z.\u0259d]", "Hardcoded secrets remain a major security hazard.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 hazardous.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "hinder", "\u043C\u0435\u0448\u0430\u0442\u044C, \u043F\u0440\u0435\u043F\u044F\u0442\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C", "[\u02C8h\u026An.d\u0259r]", "Ambiguous prompts hinder honest self-grading.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 facilitate.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "holistic", "\u0446\u0435\u043B\u043E\u0441\u0442\u043D\u044B\u0439, \u0432\u0441\u0435\u0441\u0442\u043E\u0440\u043E\u043D\u043D\u0438\u0439", "[h\u0259\u02C8l\u026As.t\u026Ak]", "Combine listening, typing, and cloze holistically.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "hybrid", "\u0433\u0438\u0431\u0440\u0438\u0434\u043D\u044B\u0439", "[\u02C8ha\u026A.br\u026Ad]", "A hybrid offline-plus-import model scales best.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "identical", "\u0438\u0434\u0435\u043D\u0442\u0438\u0447\u043D\u044B\u0439, \u0442\u043E\u0447\u043D\u043E \u0442\u0430\u043A\u043E\u0439 \u0436\u0435", "[a\u026A\u02C8den.t\u026A.k\u0259l]", "Prevent identical duplicates inside one deck.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: identical to.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "illuminate", "\u043E\u0441\u0432\u0435\u0449\u0430\u0442\u044C, \u043F\u0440\u043E\u044F\u0441\u043D\u044F\u0442\u044C", "[\u026A\u02C8lu\u02D0.m\u026A.ne\u026At]", "Examples illuminate subtle verb nuances.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 illumination.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "immerse", "\u043F\u043E\u0433\u0440\u0443\u0436\u0430\u0442\u044C(\u0441\u044F)", "[\u026A\u02C8m\u025C\u02D0s]", "Immerse yourself in authentic daily texts.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: immerse in.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "imminent", "\u043D\u0435\u043C\u0438\u043D\u0443\u0435\u043C\u044B\u0439, \u0441\u043A\u043E\u0440\u044B\u0439", "[\u02C8\u026Am.\u026A.n\u0259nt]", "Start reviewing long before imminent exams.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 eminent (\u0432\u044B\u0434\u0430\u044E\u0449\u0438\u0439\u0441\u044F).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "impartial", "\u0431\u0435\u0441\u043F\u0440\u0438\u0441\u0442\u0440\u0430\u0441\u0442\u043D\u044B\u0439", "[\u026Am\u02C8p\u0251\u02D0.\u0283\u0259l]", "Objective tests stay impartial and repeatable.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 biased.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "impose", "\u043D\u0430\u0432\u044F\u0437\u044B\u0432\u0430\u0442\u044C, \u0432\u0432\u043E\u0434\u0438\u0442\u044C", "[\u026Am\u02C8p\u0259\u028Az]", "Impose clear server-side size limits on imports.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: impose on.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "inadequate", "\u043D\u0435\u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u044B\u0439", "[\u026An\u02C8\xE6d.\u026A.kw\u0259t]", "Sixty words would be inadequate for a thesis.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 adequate.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "incidental", "\u0441\u043B\u0443\u0447\u0430\u0439\u043D\u044B\u0439, \u0441\u043E\u043F\u0443\u0442\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439", "[\u02CC\u026An.s\u026A\u02C8den.t\u0259l]", "Incidental reading reinforces active flashcards.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "inclusive", "\u0432\u043A\u043B\u044E\u0447\u0430\u044E\u0449\u0438\u0439 \u0432\u0441\u0451, \u0438\u043D\u043A\u043B\u044E\u0437\u0438\u0432\u043D\u044B\u0439", "[\u026An\u02C8klu\u02D0.s\u026Av]", "Keep range boundaries clearly inclusive.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: inclusive of.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "incremental", "\u043F\u043E\u0448\u0430\u0433\u043E\u0432\u044B\u0439, \u043F\u043E\u0441\u0442\u0435\u043F\u0435\u043D\u043D\u044B\u0439", "[\u02CC\u026A\u014B.kr\u0259\u02C8men.t\u0259l]", "Make incremental improvements and verify each.", "\u0427\u0430\u0441\u0442\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u043A\u0438.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "indispensable", "\u043D\u0435\u0437\u0430\u043C\u0435\u043D\u0438\u043C\u044B\u0439", "[\u02CC\u026An.d\u026A\u02C8spen.s\u0259.b\u0259l]", "Unit tests become indispensable during refactors.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: indispensable to / for.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "induce", "\u0432\u044B\u0437\u044B\u0432\u0430\u0442\u044C, \u043F\u043E\u0431\u0443\u0436\u0434\u0430\u0442\u044C", "[\u026An\u02C8dju\u02D0s]", "Clear rewards induce steady daily practice.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "infer", "\u0434\u0435\u043B\u0430\u0442\u044C \u0432\u044B\u0432\u043E\u0434, \u0434\u043E\u0433\u0430\u0434\u044B\u0432\u0430\u0442\u044C\u0441\u044F", "[\u026An\u02C8f\u025C\u02D0r]", "Infer unknown words from surrounding clauses.", "\u0423\u0434\u0432\u043E\u0435\u043D\u0438\u0435 r: inferred.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "infinite", "\u0431\u0435\u0441\u043A\u043E\u043D\u0435\u0447\u043D\u044B\u0439", "[\u02C8\u026An.f\u026A.n\u0259t]", "Pagination handles seemingly infinite lists cleanly.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 finite.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "inhibit", "\u0441\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0442\u044C, \u0442\u043E\u0440\u043C\u043E\u0437\u0438\u0442\u044C", "[\u026An\u02C8h\u026Ab.\u026At]", "Fear of errors inhibits speaking confidence.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 inhibition.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "innovative", "\u0438\u043D\u043D\u043E\u0432\u0430\u0446\u0438\u043E\u043D\u043D\u044B\u0439", "[\u02C8\u026An.\u0259.ve\u026A.t\u026Av]", "Pairs and cloze keep practice innovative.", "\u041E\u0442 \u0441\u0443\u0449. innovation.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "intact", "\u043D\u0435\u0442\u0440\u043E\u043D\u0443\u0442\u044B\u0439, \u0446\u0435\u043B\u044B\u0439", "[\u026An\u02C8t\xE6kt]", "Migrations leave existing user progress intact.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "integral", "\u043D\u0435\u043E\u0442\u044A\u0435\u043C\u043B\u0435\u043C\u044B\u0439", "[\u02C8\u026An.t\u026A.\u0261r\u0259l]", "Listening is an integral part of fluency.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: integral to.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "intense", "\u0438\u043D\u0442\u0435\u043D\u0441\u0438\u0432\u043D\u044B\u0439, \u043D\u0430\u043F\u0440\u044F\u0436\u0451\u043D\u043D\u044B\u0439", "[\u026An\u02C8tens]", "Intense drills work best in short bursts.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 intensity.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "interactive", "\u0438\u043D\u0442\u0435\u0440\u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0439", "[\u02CC\u026An.t\u0259r\u02C8\xE6k.t\u026Av]", "Interactive hints prevent frustrating dead ends.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 interact.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "intermediate", "\u043F\u0440\u043E\u043C\u0435\u0436\u0443\u0442\u043E\u0447\u043D\u044B\u0439; \u0441\u0440\u0435\u0434\u043D\u0438\u0439 (\u0443\u0440\u043E\u0432\u0435\u043D\u044C)", "[\u02CC\u026An.t\u0259\u02C8mi\u02D0.di.\u0259t]", "B1 and B2 represent intermediate fluency.", "\u0423\u0440\u043E\u0432\u043D\u0438 CEFR.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "intervene", "\u0432\u043C\u0435\u0448\u0438\u0432\u0430\u0442\u044C\u0441\u044F", "[\u02CC\u026An.t\u0259\u02C8vi\u02D0n]", "Do not intervene before the learner tries recalling.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 intervention.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "intuitive", "\u0438\u043D\u0442\u0443\u0438\u0442\u0438\u0432\u043D\u043E \u043F\u043E\u043D\u044F\u0442\u043D\u044B\u0439", "[\u026An\u02C8tju\u02D0.\u026A.t\u026Av]", "Requirements call for an intuitive SPA layout.", "\u041E\u0442 \u0441\u0443\u0449. intuition.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "invoke", "\u0432\u044B\u0437\u044B\u0432\u0430\u0442\u044C (\u0444\u0443\u043D\u043A\u0446\u0438\u044E, \u043C\u0435\u0442\u043E\u0434)", "[\u026An\u02C8v\u0259\u028Ak]", "Routes invoke service methods, never raw SQL.", "\u0427\u0430\u0441\u0442\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D \u043F\u0440\u043E\u0433\u0440\u0430\u043C\u043C\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u044F.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "isolate", "\u0438\u0437\u043E\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8a\u026A.s\u0259.le\u026At]", "Isolate pure scoring logic for fast unit tests.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 isolation.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "iterative", "\u0438\u0442\u0435\u0440\u0430\u0442\u0438\u0432\u043D\u044B\u0439", "[\u02C8\u026At.\u0259r.\u0259.t\u026Av]", "Build the diploma in iterative verified steps.", "\u041E\u0442 \u0441\u0443\u0449. iteration.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "layout", "\u043C\u0430\u043A\u0435\u0442, \u0432\u0451\u0440\u0441\u0442\u043A\u0430", "[\u02C8le\u026A.a\u028At]", "A clean grid layout keeps cards scannable.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "legacy", "\u0443\u0441\u0442\u0430\u0440\u0435\u0432\u0448\u0438\u0439; \u043D\u0430\u0441\u043B\u0435\u0434\u0438\u0435", "[\u02C8le\u0261.\u0259.si]", "Support legacy databases with safe migrations.", "Legacy code / schema.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "legitimate", "\u0437\u0430\u043A\u043E\u043D\u043D\u044B\u0439, \u043E\u0431\u043E\u0441\u043D\u043E\u0432\u0430\u043D\u043D\u044B\u0439", "[l\u026A\u02C8d\u0292\u026At.\u026A.m\u0259t]", "Typo tolerance welcomes legitimate near misses.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 illegitimate.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "lexicon", "\u043B\u0435\u043A\u0441\u0438\u043A\u043E\u043D, \u0441\u043B\u043E\u0432\u0430\u0440\u043D\u044B\u0439 \u0437\u0430\u043F\u0430\u0441", "[\u02C8lek.s\u026A.k\u0259n]", "Build a personal lexicon tailored to your goals.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 vocabulary.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "linear", "\u043B\u0438\u043D\u0435\u0439\u043D\u044B\u0439", "[\u02C8l\u026An.i.\u0259r]", "Progress is rarely linear across every week.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 non-linear.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "linguistic", "\u043B\u0438\u043D\u0433\u0432\u0438\u0441\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439, \u044F\u0437\u044B\u043A\u043E\u0432\u043E\u0439", "[l\u026A\u014B\u02C8\u0261w\u026As.t\u026Ak]", "Respect linguistic norms across five languages.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "literal", "\u0431\u0443\u043A\u0432\u0430\u043B\u044C\u043D\u044B\u0439", "[\u02C8l\u026At.\u0259r.\u0259l]", "Avoid literal word-for-word translation traps.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 literally.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "logical", "\u043B\u043E\u0433\u0438\u0447\u043D\u044B\u0439, \u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0439", "[\u02C8l\u0252d\u0292.\u026A.k\u0259l]", "Group screens in a logical student workflow.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 logically.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "longitude", "\u0434\u043E\u043B\u0433\u043E\u0442\u0430", "[\u02C8l\u0252n.\u0261\u026A.tju\u02D0d]", "Maps store both latitude and longitude values.", "\u0413\u0435\u043E\u0433\u0440\u0430\u0444\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0442\u0435\u0440\u043C\u0438\u043D.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "B2", "manifest", "\u043F\u0440\u043E\u044F\u0432\u043B\u044F\u0442\u044C\u0441\u044F; \u044F\u0432\u043D\u044B\u0439", "[\u02C8m\xE6n.\u026A.fest]", "Bugs often manifest only on legacy schemas.", "\u0413\u043B\u0430\u0433\u043E\u043B \u0438 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "manual", "\u0440\u0443\u0447\u043D\u043E\u0439; \u0440\u0443\u043A\u043E\u0432\u043E\u0434\u0441\u0442\u0432\u043E", "[\u02C8m\xE6n.ju.\u0259l]", "Offer both manual add and batch CSV import.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 automatic.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "margin", "\u043E\u0442\u0441\u0442\u0443\u043F; \u0437\u0430\u043F\u0430\u0441; \u043C\u0430\u0440\u0436\u0430", "[\u02C8m\u0251\u02D0.d\u0292\u026An]", "Give clean margins so paper cards breathe.", "Also CSS margin.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "mechanism", "\u043C\u0435\u0445\u0430\u043D\u0438\u0437\u043C", "[\u02C8mek.\u0259.n\u026A.z\u0259m]", "Spaced repetition is a proven memory mechanism.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "mediate", "\u043F\u043E\u0441\u0440\u0435\u0434\u043D\u0438\u0447\u0430\u0442\u044C", "[\u02C8mi\u02D0.di.e\u026At]", "Services mediate cleanly between HTTP and DAL.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 mediation.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "memorize", "\u0437\u0430\u0443\u0447\u0438\u0432\u0430\u0442\u044C \u043D\u0430\u0438\u0437\u0443\u0441\u0442\u044C", "[\u02C8mem.\u0259.ra\u026Az]", "Understand rules first, then memorize patterns.", "\u0411\u0440\u0438\u0442.: memorise.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "metric", "\u043C\u0435\u0442\u0440\u0438\u043A\u0430, \u043F\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C", "[\u02C8met.r\u026Ak]", "Accuracy and retention are your primary metrics.", "\u0427\u0430\u0441\u0442\u043E \u0432\u043E \u043C\u043D. \u0447. \u2014 metrics.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "migrate", "\u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u0442\u044C, \u043C\u0438\u0433\u0440\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[ma\u026A\u02C8\u0261re\u026At]", "Migrate schemas idempotently on server startup.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 migration.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "minimal", "\u043C\u0438\u043D\u0438\u043C\u0430\u043B\u044C\u043D\u044B\u0439", "[\u02C8m\u026An.\u026A.m\u0259l]", "Keep controls minimal to maintain calm focus.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 maximal.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "misconception", "\u0437\u0430\u0431\u043B\u0443\u0436\u0434\u0435\u043D\u0438\u0435", "[\u02CCm\u026As.k\u0259n\u02C8sep.\u0283\u0259n]", "Instant notes clear up common misconceptions.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "mode", "\u0440\u0435\u0436\u0438\u043C", "[m\u0259\u028Ad]", "Switch between quiz, cloze, and typing mode.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "moderate", "\u0443\u043C\u0435\u0440\u0435\u043D\u043D\u044B\u0439", "[\u02C8m\u0252d.\u0259r.\u0259t]", "Moderate daily goals outperform extreme plans.", "\u0413\u043B\u0430\u0433\u043E\u043B \u2014 [\u02C8m\u0252d.\u0259.re\u026At].", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "modular", "\u043C\u043E\u0434\u0443\u043B\u044C\u043D\u044B\u0439", "[\u02C8m\u0252d.j\u028A.l\u0259r]", "Split large word lists into modular files.", "\u041E\u0442 \u0441\u0443\u0449. module.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "monitor", "\u043E\u0442\u0441\u043B\u0435\u0436\u0438\u0432\u0430\u0442\u044C; \u043C\u043E\u043D\u0438\u0442\u043E\u0440", "[\u02C8m\u0252n.\u026A.t\u0259r]", "Administrators monitor platform health metrics.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "native", "\u0440\u043E\u0434\u043D\u043E\u0439; \u043D\u043E\u0441\u0438\u0442\u0435\u043B\u044C \u044F\u0437\u044B\u043A\u0430", "[\u02C8ne\u026A.t\u026Av]", "A native speaker knows tens of thousands of words.", "Native speaker.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "navigate", "\u043F\u0435\u0440\u0435\u043C\u0435\u0449\u0430\u0442\u044C\u0441\u044F, \u043E\u0440\u0438\u0435\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C\u0441\u044F", "[\u02C8n\xE6v.\u026A.\u0261e\u026At]", "Navigate pages quickly with keyboard shortcuts.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 navigation.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "B2", "negotiate", "\u0432\u0435\u0441\u0442\u0438 \u043F\u0435\u0440\u0435\u0433\u043E\u0432\u043E\u0440\u044B", "[n\u026A\u02C8\u0261\u0259\u028A.\u0283i.e\u026At]", "Practice polite phrasing to negotiate clearly.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 negotiation.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "neutral", "\u043D\u0435\u0439\u0442\u0440\u0430\u043B\u044C\u043D\u044B\u0439", "[\u02C8nju\u02D0.tr\u0259l]", "Use neutral tone in formal academic writing.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 neutrality.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "B2", "norm", "\u043D\u043E\u0440\u043C\u0430, \u0441\u0442\u0430\u043D\u0434\u0430\u0440\u0442", "[n\u0254\u02D0m]", "Automated checks enforce repository norms.", "\u041C\u043D. \u0447. \u2014 norms.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "notation", "\u043E\u0431\u043E\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435, \u0437\u0430\u043F\u0438\u0441\u044C", "[n\u0259\u028A\u02C8te\u026A.\u0283\u0259n]", "IPA notation shows exact vowel stress.", "\u041C\u0443\u0437\u044B\u043A\u0430\u043B\u044C\u043D\u0430\u044F \u0438\u043B\u0438 \u0444\u043E\u043D\u0435\u0442\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u0437\u0430\u043F\u0438\u0441\u044C.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "B2", "notion", "\u043F\u043E\u043D\u044F\u0442\u0438\u0435, \u043F\u0440\u0435\u0434\u0441\u0442\u0430\u0432\u043B\u0435\u043D\u0438\u0435", "[\u02C8n\u0259\u028A.\u0283\u0259n]", "Discard the notion that errors equal failure.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 idea / concept.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "obey", "\u043F\u043E\u0434\u0447\u0438\u043D\u044F\u0442\u044C\u0441\u044F, \u0441\u043E\u0431\u043B\u044E\u0434\u0430\u0442\u044C", "[\u0259\u02C8be\u026A]", "Strict tests ensure queries obey rules.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 violate.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "B2", "omit", "\u043F\u0440\u043E\u043F\u0443\u0441\u043A\u0430\u0442\u044C, \u043E\u043F\u0443\u0441\u043A\u0430\u0442\u044C", "[\u0259\u028A\u02C8m\u026At]", "Do not omit optional fields in CSV docs.", "\u0423\u0434\u0432\u043E\u0435\u043D\u0438\u0435 t: omitted.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "B2", "optimal", "\u043E\u043F\u0442\u0438\u043C\u0430\u043B\u044C\u043D\u044B\u0439", "[\u02C8\u0252p.t\u026A.m\u0259l]", "Ten to fifteen cards is an optimal round size.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 optimize.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"]
];

// server/dal/catalog/enWordsC1.ts
var EN_WORDS_C1 = [
  // Академический дискурс и аргументация (25)
  ["en", "word", "C1", "ubiquitous", "\u0432\u0435\u0437\u0434\u0435\u0441\u0443\u0449\u0438\u0439, \u043F\u043E\u0432\u0441\u0435\u043C\u0435\u0441\u0442\u043D\u044B\u0439", "[ju\u02D0\u02C8b\u026Ak.w\u026A.t\u0259s]", "Smartphones have made flashcard learning ubiquitous.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u0438 \u043D\u0430\u0443\u0447\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "pragmatic", "\u043F\u0440\u0430\u0433\u043C\u0430\u0442\u0438\u0447\u043D\u044B\u0439, \u043F\u0440\u0430\u043A\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439", "[pr\xE6\u0261\u02C8m\xE6t.\u026Ak]", "Take a pragmatic stance on feature priorities.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 pragmatism.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "paradigm", "\u043F\u0430\u0440\u0430\u0434\u0438\u0433\u043C\u0430, \u043C\u043E\u0434\u0435\u043B\u044C", "[\u02C8p\xE6r.\u0259.da\u026Am]", "Spaced repetition shifted the study paradigm.", "\u0411\u0443\u043A\u0432\u0430 g \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "quintessential", "\u0442\u0438\u043F\u0438\u0447\u043D\u044B\u0439, \u043E\u0431\u0440\u0430\u0437\u0446\u043E\u0432\u044B\u0439", "[\u02CCkw\u026An.t\u026A\u02C8sen.\u0283\u0259l]", "This theorem is the quintessential proof.", "\u0412\u044B\u0440\u0430\u0436\u0430\u0435\u0442 \u0432\u044B\u0441\u0448\u0443\u044E \u0441\u0442\u0435\u043F\u0435\u043D\u044C \u0442\u0438\u043F\u0438\u0447\u043D\u043E\u0441\u0442\u0438.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "juxtapose", "\u0441\u043E\u043F\u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C \u0440\u044F\u0434\u043E\u043C (\u0434\u043B\u044F \u043A\u043E\u043D\u0442\u0440\u0430\u0441\u0442\u0430)", "[\u02CCd\u0292\u028Ck.st\u0259\u02C8p\u0259\u028Az]", "The chapter juxtaposes passive and active recall.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 juxtaposition.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "corroborate", "\u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0442\u044C (\u0434\u0430\u043D\u043D\u044B\u043C\u0438/\u0444\u0430\u043A\u0442\u0430\u043C\u0438)", "[k\u0259\u02C8r\u0252b.\u0259.re\u026At]", "Independent benchmarks corroborate our claims.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u0435\u0435, \u0447\u0435\u043C confirm.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "refute", "\u043E\u043F\u0440\u043E\u0432\u0435\u0440\u0433\u0430\u0442\u044C", "[r\u026A\u02C8fju\u02D0t]", "Empirical results refute the initial guess.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 refutation.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "substantiate", "\u043F\u043E\u0434\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430\u043C\u0438", "[s\u0259b\u02C8st\xE6n.\u0283i.e\u026At]", "Substantiate every thesis claim with metrics.", "Collocation: substantiate an argument.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "scrutinize", "\u0442\u0449\u0430\u0442\u0435\u043B\u044C\u043D\u043E \u0438\u0437\u0443\u0447\u0430\u0442\u044C, \u043F\u0440\u043E\u0432\u0435\u0440\u044F\u0442\u044C", "[\u02C8skru\u02D0.t\u026A.na\u026Az]", "The committee will scrutinize every SQL query.", "\u0411\u0440\u0438\u0442.: scrutinise; \u0441\u0443\u0449. \u2014 scrutiny.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "elucidate", "\u0440\u0430\u0437\u044A\u044F\u0441\u043D\u044F\u0442\u044C, \u043F\u0440\u043E\u043B\u0438\u0432\u0430\u0442\u044C \u0441\u0432\u0435\u0442", "[i\u02C8lu\u02D0.s\u026A.de\u026At]", "Diagrams help elucidate asynchronous flows.", "\u041E\u0447\u0435\u043D\u044C \u0444\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0441\u0438\u043D\u043E\u043D\u0438\u043C explain.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "exacerbate", "\u0443\u0441\u0443\u0433\u0443\u0431\u043B\u044F\u0442\u044C, \u043E\u0431\u043E\u0441\u0442\u0440\u044F\u0442\u044C", "[\u026A\u0261\u02C8z\xE6s.\u0259.be\u026At]", "Missing indexes exacerbate latency spikes.", "Collocation: exacerbate a problem.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "alleviate", "\u043E\u0431\u043B\u0435\u0433\u0447\u0430\u0442\u044C, \u043E\u0441\u043B\u0430\u0431\u043B\u044F\u0442\u044C (\u043D\u0430\u0433\u0440\u0443\u0437\u043A\u0443)", "[\u0259\u02C8li\u02D0.vi.e\u026At]", "Pagination alleviates heavy browser rendering.", "Collocation: alleviate pressure/burden.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "underscore", "\u043E\u0441\u043E\u0431\u043E \u043F\u043E\u0434\u0447\u0451\u0440\u043A\u0438\u0432\u0430\u0442\u044C", "[\u02CC\u028Cn.d\u0259\u02C8sk\u0254\u02D0r]", "Zero console errors underscore build quality.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C highlight/emphasize.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "bolster", "\u0443\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C, \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0442\u044C", "[\u02C8b\u0259\u028Al.st\u0259r]", "Integration tests bolster release confidence.", "Collocation: bolster credibility.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "circumvent", "\u043E\u0431\u0445\u043E\u0434\u0438\u0442\u044C (\u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u0438\u0435)", "[\u02CCs\u025C\u02D0.k\u0259m\u02C8vent]", "Validation prevents users from circumventing limits.", "\u0427\u0430\u0441\u0442\u043E \u0432 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438 \u0438 \u043F\u0440\u0430\u0432\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "concur", "\u0441\u043E\u0433\u043B\u0430\u0448\u0430\u0442\u044C\u0441\u044F (\u043E\u0444\u0438\u0446\u0438\u0430\u043B\u044C\u043D\u043E)", "[k\u0259n\u02C8k\u025C\u02D0r]", "Both reviewers concur on the architecture.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: concur with someone.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "contend", "\u0443\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0442\u044C; \u0431\u043E\u0440\u043E\u0442\u044C\u0441\u044F", "[k\u0259n\u02C8tend]", "Analysts contend that context beats rote lists.", "Contend with \u2014 \u0441\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C\u0441\u044F \u0441 \u0442\u0440\u0443\u0434\u043D\u043E\u0441\u0442\u044C\u044E.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "culminate", "\u0437\u0430\u0432\u0435\u0440\u0448\u0430\u0442\u044C\u0441\u044F \u0432\u044B\u0441\u0448\u0435\u0439 \u0442\u043E\u0447\u043A\u043E\u0439", "[\u02C8k\u028Cl.m\u026A.ne\u026At]", "Four years culminate in the diploma defense.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: culminate in.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "delineate", "\u0447\u0451\u0442\u043A\u043E \u043E\u0447\u0435\u0440\u0447\u0438\u0432\u0430\u0442\u044C, \u0440\u0430\u0437\u0433\u0440\u0430\u043D\u0438\u0447\u0438\u0432\u0430\u0442\u044C", "[d\u026A\u02C8l\u026An.i.e\u026At]", "Delineate responsibilities across three layers.", "\u0422\u043E\u0447\u043D\u044B\u0439 \u0430\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "disseminate", "\u0440\u0430\u0441\u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u044F\u0442\u044C (\u0437\u043D\u0430\u043D\u0438\u044F/\u0434\u0430\u043D\u043D\u044B\u0435)", "[d\u026A\u02C8sem.\u026A.ne\u026At]", "Open repositories disseminate research findings.", "Collocation: disseminate information.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "emulate", "\u043F\u043E\u0434\u0440\u0430\u0436\u0430\u0442\u044C; \u044D\u043C\u0443\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8em.j\u028A.le\u026At]", "The container emulates the target runtime.", "\u0412 IT \u2014 \u044D\u043C\u0443\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043F\u043E\u0432\u0435\u0434\u0435\u043D\u0438\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "engender", "\u043F\u043E\u0440\u043E\u0436\u0434\u0430\u0442\u044C, \u0432\u044B\u0437\u044B\u0432\u0430\u0442\u044C", "[\u026An\u02C8d\u0292en.d\u0259r]", "Clear feedback engenders learner trust.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0441\u0438\u043D\u043E\u043D\u0438\u043C cause/produce.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "epitomize", "\u0432\u043E\u043F\u043B\u043E\u0449\u0430\u0442\u044C, \u043E\u043B\u0438\u0446\u0435\u0442\u0432\u043E\u0440\u044F\u0442\u044C", "[\u026A\u02C8p\u026At.\u0259.ma\u026Az]", "Minimalist paper UI epitomizes calm focus.", "\u0411\u0440\u0438\u0442.: epitomise.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "extrapolate", "\u044D\u043A\u0441\u0442\u0440\u0430\u043F\u043E\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u0434\u0435\u043B\u0430\u0442\u044C \u043F\u0440\u043E\u0433\u043D\u043E\u0437", "[\u026Ak\u02C8str\xE6p.\u0259.le\u026At]", "Extrapolate retention trends from past drills.", "\u0412 \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0435 \u0438 \u043D\u0430\u0443\u043A\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "facilitative", "\u0441\u043E\u0434\u0435\u0439\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439, \u043E\u0431\u043B\u0435\u0433\u0447\u0430\u044E\u0449\u0438\u0439", "[f\u0259\u02C8s\u026Al.\u026A.t\u0259.t\u026Av]", "A facilitative tutor asks guiding questions.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 facilitate.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  // Архитектура ПО, точность и системные свойства (25)
  ["en", "word", "C1", "idempotent", "\u0438\u0434\u0435\u043C\u043F\u043E\u0442\u0435\u043D\u0442\u043D\u044B\u0439", "[\u02CCa\u026A.d\u0259m\u02C8p\u0259\u028A.t\u0259nt]", "Migrations must remain idempotent across restarts.", "\u041A\u043B\u044E\u0447\u0435\u0432\u043E\u0439 \u0442\u0435\u0440\u043C\u0438\u043D REST \u0438 \u0431\u0430\u0437 \u0434\u0430\u043D\u043D\u044B\u0445.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "deterministic", "\u0434\u0435\u0442\u0435\u0440\u043C\u0438\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439, \u043F\u0440\u0435\u0434\u0441\u043A\u0430\u0437\u0443\u0435\u043C\u044B\u0439", "[d\u026A\u02CCt\u025C\u02D0.m\u026A\u02C8n\u026As.t\u026Ak]", "Pure functions produce deterministic outputs.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 non-deterministic.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "epistemology", "\u044D\u043F\u0438\u0441\u0442\u0435\u043C\u043E\u043B\u043E\u0433\u0438\u044F, \u0442\u0435\u043E\u0440\u0438\u044F \u043F\u043E\u0437\u043D\u0430\u043D\u0438\u044F", "[\u026A\u02CCp\u026As.t\u0259\u02C8m\u0252l.\u0259.d\u0292i]", "Epistemology asks how we validate knowledge.", "\u0424\u0438\u043B\u043E\u0441\u043E\u0444\u0441\u043A\u0438\u0439 \u0438 \u0430\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0442\u0435\u0440\u043C\u0438\u043D.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "granular", "\u0433\u0440\u0430\u043D\u0443\u043B\u044F\u0440\u043D\u044B\u0439, \u0434\u0435\u0442\u0430\u043B\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439", "[\u02C8\u0261r\xE6n.j\u028A.l\u0259r]", "Granular filters make six hundred cards manageable.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 granularity.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "heuristic", "\u044D\u0432\u0440\u0438\u0441\u0442\u0438\u043A\u0430; \u044D\u0432\u0440\u0438\u0441\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439", "[hj\u028A\u0259\u02C8r\u026As.t\u026Ak]", "SM-2 relies on a simple spacing heuristic.", "\u041C\u0435\u0442\u043E\u0434 \u043F\u0440\u0438\u0431\u043B\u0438\u0436\u0451\u043D\u043D\u043E\u0433\u043E \u0440\u0435\u0448\u0435\u043D\u0438\u044F \u0437\u0430\u0434\u0430\u0447\u0438.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "immutable", "\u043D\u0435\u0438\u0437\u043C\u0435\u043D\u044F\u0435\u043C\u044B\u0439", "[\u026A\u02C8mju\u02D0.t\u0259.b\u0259l]", "Prefer immutable state updates in React.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 mutable.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "imperative", "\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439; \u0438\u043C\u043F\u0435\u0440\u0430\u0442\u0438\u0432\u043D\u044B\u0439", "[\u026Am\u02C8per.\u0259.t\u026Av]", "Strict input validation is imperative.", "\u0422\u0430\u043A\u0436\u0435 \u2014 \u043F\u043E\u0432\u0435\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u043D\u0430\u043A\u043B\u043E\u043D\u0435\u043D\u0438\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "inherent", "\u043F\u0440\u0438\u0441\u0443\u0449\u0438\u0439, \u043D\u0435\u043E\u0442\u044A\u0435\u043C\u043B\u0435\u043C\u044B\u0439", "[\u026An\u02C8h\u026A\u0259.r\u0259nt]", "Latency is inherent in distributed calls.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: inherent in.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "interoperable", "\u0441\u043E\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u044B\u0439 \u043C\u0435\u0436\u0434\u0443 \u0441\u0438\u0441\u0442\u0435\u043C\u0430\u043C\u0438", "[\u02CC\u026An.t\u0259r\u02C8\u0252p.\u0259r.\u0259.b\u0259l]", "JSON schemas keep APIs interoperable.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 interoperability.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "intrinsic", "\u0432\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u0438\u0439, \u0441\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439", "[\u026An\u02C8tr\u026An.z\u026Ak]", "Intrinsic motivation outlasts external prizes.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 extrinsic.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "latency", "\u0437\u0430\u0434\u0435\u0440\u0436\u043A\u0430 (\u043E\u0442\u043A\u043B\u0438\u043A\u0430)", "[\u02C8le\u026A.t\u0259n.si]", "Keep API latency under fifty milliseconds.", "\u0412 \u0441\u0435\u0442\u044F\u0445 \u0438 \u0411\u0414.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "monolithic", "\u043C\u043E\u043D\u043E\u043B\u0438\u0442\u043D\u044B\u0439", "[\u02CCm\u0252n.\u0259\u02C8l\u026A\u03B8.\u026Ak]", "Avoid monolithic handlers by using services.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 modular / microservices.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "mutable", "\u0438\u0437\u043C\u0435\u043D\u044F\u0435\u043C\u044B\u0439", "[\u02C8mju\u02D0.t\u0259.b\u0259l]", "Shared mutable state introduces race conditions.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 immutable.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "obsolete", "\u0443\u0441\u0442\u0430\u0440\u0435\u0432\u0448\u0438\u0439, \u0432\u044B\u0448\u0435\u0434\u0448\u0438\u0439 \u0438\u0437 \u0443\u043F\u043E\u0442\u0440\u0435\u0431\u043B\u0435\u043D\u0438\u044F", "[\u02CC\u0252b.s\u0259\u02C8li\u02D0t]", "Remove obsolete stubs from production seeds.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 deprecated / outdated.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "orthogonal", "\u043D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u044B\u0439, \u043E\u0440\u0442\u043E\u0433\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u0439", "[\u0254\u02D0\u02C8\u03B8\u0252\u0261.\u0259n.\u0259l]", "Keep UI themes orthogonal to business logic.", "\u041F\u0435\u0440\u0435\u043D\u043E\u0441\u043D\u043E\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435 \u0432 \u0430\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u0435 \u041F\u041E.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "paradox", "\u043F\u0430\u0440\u0430\u0434\u043E\u043A\u0441", "[\u02C8p\xE6r.\u0259.d\u0252ks]", "The paradox is that reviewing less often builds memory.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 paradoxical.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "pervasive", "\u0432\u0441\u0435\u043F\u0440\u043E\u043D\u0438\u043A\u0430\u044E\u0449\u0438\u0439, \u0440\u0430\u0441\u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0439", "[p\u0259\u02C8ve\u026A.s\u026Av]", "Cloud deployment has become pervasive.", "Collocation: pervasive influence.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "polymorphic", "\u043F\u043E\u043B\u0438\u043C\u043E\u0440\u0444\u043D\u044B\u0439", "[\u02CCp\u0252l.i\u02C8m\u0254\u02D0.f\u026Ak]", "Polymorphic helpers adapt across item kinds.", "\u0422\u0435\u0440\u043C\u0438\u043D \u041E\u041E\u041F \u0438 \u0442\u0438\u043F\u0438\u0437\u0430\u0446\u0438\u0438.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "prevalent", "\u043F\u0440\u0435\u043E\u0431\u043B\u0430\u0434\u0430\u044E\u0449\u0438\u0439, \u0440\u0430\u0441\u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0439", "[\u02C8prev.\u0259l.\u0259nt]", "Preposition errors are prevalent at B1.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 prevalence.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "proliferate", "\u0441\u0442\u0440\u0435\u043C\u0438\u0442\u0435\u043B\u044C\u043D\u043E \u0440\u0430\u0441\u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u044F\u0442\u044C\u0441\u044F", "[pr\u0259\u02C8l\u026Af.\u0259.re\u026At]", "Uncurated lists proliferate without governance.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 proliferation.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "propagate", "\u0440\u0430\u0441\u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u044F\u0442\u044C(\u0441\u044F), \u043F\u0440\u043E\u0431\u0440\u0430\u0441\u044B\u0432\u0430\u0442\u044C", "[\u02C8pr\u0252p.\u0259.\u0261e\u026At]", "Propagate typed errors to the HTTP handler.", "\u0412 \u041F\u041E \u2014 error/event propagation.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "reconcile", "\u0441\u043E\u0433\u043B\u0430\u0441\u043E\u0432\u044B\u0432\u0430\u0442\u044C, \u043F\u0440\u0438\u043C\u0438\u0440\u044F\u0442\u044C", "[\u02C8rek.\u0259n.sa\u026Al]", "Reconcile client cache with server state.", "\u0412 React \u2014 reconciliation.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "reproducible", "\u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u043C\u044B\u0439", "[\u02CCri\u02D0.pr\u0259\u02C8dju\u02D0.s\u0259.b\u0259l]", "Docker ensures reproducible builds on any host.", "\u041A\u043B\u044E\u0447\u0435\u0432\u043E\u0439 \u043A\u0440\u0438\u0442\u0435\u0440\u0438\u0439 \u043D\u0430\u0443\u043A\u0438 \u0438 DevOps.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "resurgence", "\u0432\u043E\u0437\u0440\u043E\u0436\u0434\u0435\u043D\u0438\u0435, \u043D\u043E\u0432\u044B\u0439 \u043F\u043E\u0434\u044A\u0451\u043C", "[r\u026A\u02C8s\u025C\u02D0.d\u0292\u0259ns]", "Spaced repetition has seen a digital resurgence.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 resurge.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "seamless", "\u0431\u0435\u0441\u0448\u043E\u0432\u043D\u044B\u0439, \u043F\u043B\u0430\u0432\u043D\u044B\u0439", "[\u02C8si\u02D0m.l\u0259s]", "Seamless transitions keep learners focused.", "Collocation: seamless integration.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  // Тонкая выразительность, риторика и оттенки (25)
  ["en", "word", "C1", "nuanced", "\u0442\u043E\u043D\u043A\u0438\u0439, \u0441 \u043D\u044E\u0430\u043D\u0441\u0430\u043C\u0438", "[\u02C8nju\u02D0.\u0251\u02D0nst]", "Provide nuanced explanations of modal verbs.", "\u041E\u0442 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0433\u043E nuance.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "succinct", "\u0441\u0436\u0430\u0442\u044B\u0439 \u0438 \u043F\u0440\u0435\u0434\u0435\u043B\u044C\u043D\u043E \u0442\u043E\u0447\u043D\u044B\u0439", "[s\u0259k\u02C8s\u026A\u014Bkt]", "Keep your final defense slide succinct.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C concise.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "verbose", "\u043C\u043D\u043E\u0433\u043E\u0441\u043B\u043E\u0432\u043D\u044B\u0439", "[v\u025C\u02D0\u02C8b\u0259\u028As]", "Avoid verbose boilerplate in controllers.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C concise/succinct.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "lucid", "\u043A\u0440\u0438\u0441\u0442\u0430\u043B\u044C\u043D\u043E \u044F\u0441\u043D\u044B\u0439", "[\u02C8lu\u02D0.s\u026Ad]", "A lucid explanation wins over skeptics.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 lucidly.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "cogent", "\u0432\u0435\u0441\u043A\u0438\u0439, \u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438 \u043D\u0435\u043E\u043F\u0440\u043E\u0432\u0435\u0440\u0436\u0438\u043C\u044B\u0439", "[\u02C8k\u0259\u028A.d\u0292\u0259nt]", "He offered a cogent defense of SQLite.", "Collocation: cogent argument.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "eloquent", "\u043A\u0440\u0430\u0441\u043D\u043E\u0440\u0435\u0447\u0438\u0432\u044B\u0439", "[\u02C8el.\u0259.kw\u0259nt]", "Her eloquent speech held the whole room.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 eloquence.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "equivocal", "\u043D\u0435\u043E\u0434\u043D\u043E\u0437\u043D\u0430\u0447\u043D\u044B\u0439, \u0443\u043A\u043B\u043E\u043D\u0447\u0438\u0432\u044B\u0439", "[\u026A\u02C8kw\u026Av.\u0259.k\u0259l]", "Avoid equivocal answers during evaluation.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 unequivocal.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "unequivocal", "\u043E\u0434\u043D\u043E\u0437\u043D\u0430\u0447\u043D\u044B\u0439, \u043D\u0435\u0434\u0432\u0443\u0441\u043C\u044B\u0441\u043B\u0435\u043D\u043D\u044B\u0439", "[\u02CC\u028Cn.\u026A\u02C8kw\u026Av.\u0259.k\u0259l]", "Unit tests give unequivocal pass or fail signals.", "\u041E\u0447\u0435\u043D\u044C \u0441\u0438\u043B\u044C\u043D\u043E\u0435 \u0441\u043B\u043E\u0432\u043E \u0443\u0432\u0435\u0440\u0435\u043D\u043D\u043E\u0441\u0442\u0438.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "tenuous", "\u0441\u043B\u0430\u0431\u044B\u0439, \u0448\u0430\u0442\u043A\u0438\u0439 (\u043E \u0441\u0432\u044F\u0437\u0438/\u0434\u043E\u0432\u043E\u0434\u0435)", "[\u02C8ten.ju.\u0259s]", "The link between cramming and mastery is tenuous.", "Collocation: tenuous evidence.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "salient", "\u043D\u0430\u0438\u0431\u043E\u043B\u0435\u0435 \u0437\u0430\u043C\u0435\u0442\u043D\u044B\u0439, \u043A\u043B\u044E\u0447\u0435\u0432\u043E\u0439", "[\u02C8se\u026A.li.\u0259nt]", "Highlight the salient metrics at the top.", "Collocation: salient feature/point.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "tangential", "\u043F\u043E\u0431\u043E\u0447\u043D\u044B\u0439, \u043A\u043E\u0441\u0432\u0435\u043D\u043D\u044B\u0439", "[t\xE6n\u02C8d\u0292en.\u0283\u0259l]", "Skip tangential details during the pitch.", "\u041E\u0442 \u0441\u043B\u043E\u0432\u0430 tangent (\u043A\u0430\u0441\u0430\u0442\u0435\u043B\u044C\u043D\u0430\u044F).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "meticulous", "\u0441\u043A\u0440\u0443\u043F\u0443\u043B\u0451\u0437\u043D\u044B\u0439, \u0434\u043E\u0442\u043E\u0448\u043D\u044B\u0439", "[m\u0259\u02C8t\u026Ak.j\u028A.l\u0259s]", "Meticulous proofreading eliminated every typo.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 meticulously.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "astute", "\u043F\u0440\u043E\u043D\u0438\u0446\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u0441\u043E\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[\u0259\u02C8stju\u02D0t]", "An astute reviewer spotted the answer leak.", "Collocation: astute observation.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "candid", "\u043E\u0442\u043A\u0440\u043E\u0432\u0435\u043D\u043D\u044B\u0439, \u0447\u0435\u0441\u0442\u043D\u044B\u0439", "[\u02C8k\xE6n.d\u026Ad]", "Thank you for the candid code audit.", "Collocation: candid feedback.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "diligent", "\u0443\u0441\u0435\u0440\u0434\u043D\u044B\u0439, \u0441\u0442\u0430\u0440\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[\u02C8d\u026Al.\u026A.d\u0292\u0259nt]", "Diligent practice builds native intuition.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 diligence.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "fastidious", "\u0442\u0440\u0435\u0431\u043E\u0432\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u043A \u0434\u0435\u0442\u0430\u043B\u044F\u043C", "[f\xE6s\u02C8t\u026Ad.i.\u0259s]", "She is fastidious about typographic spacing.", "\u0411\u043B\u0438\u0437\u043A\u043E \u043A meticulous.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "inadvertent", "\u043D\u0435\u043F\u0440\u0435\u0434\u043D\u0430\u043C\u0435\u0440\u0435\u043D\u043D\u044B\u0439, \u0441\u043B\u0443\u0447\u0430\u0439\u043D\u044B\u0439", "[\u02CC\u026An.\u0259d\u02C8v\u025C\u02D0.t\u0259nt]", "Prevent inadvertent leaks with explicit DTOs.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 inadvertently.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "ingenious", "\u0438\u0437\u043E\u0431\u0440\u0435\u0442\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u043E\u0441\u0442\u0440\u043E\u0443\u043C\u043D\u044B\u0439", "[\u026An\u02C8d\u0292i\u02D0.ni.\u0259s]", "An ingenious heuristic keeps cards balanced.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 ingenuous (\u043D\u0430\u0438\u0432\u043D\u044B\u0439).", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "intricate", "\u0437\u0430\u043C\u044B\u0441\u043B\u043E\u0432\u0430\u0442\u044B\u0439, \u0441\u043B\u043E\u0436\u043D\u044B\u0439 \u043F\u043E \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0443", "[\u02C8\u026An.tr\u026A.k\u0259t]", "Japanese segmentation requires intricate parsing.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 intricacy.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "pivotal", "\u043F\u043E\u0432\u043E\u0440\u043E\u0442\u043D\u044B\u0439, \u0440\u0435\u0448\u0430\u044E\u0449\u0438\u0439", "[\u02C8p\u026Av.\u0259.t\u0259l]", "Testing played a pivotal role in reliability.", "Collocation: pivotal moment/role.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "plenary", "\u043F\u043E\u043B\u043D\u044B\u0439, \u043F\u043B\u0435\u043D\u0430\u0440\u043D\u044B\u0439", "[\u02C8pli\u02D0.n\u0259r.i]", "Present findings at the plenary session.", "\u0410\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u0438 \u043A\u043E\u043D\u0444\u0435\u0440\u0435\u043D\u0446-\u043B\u0435\u043A\u0441\u0438\u043A\u0430.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "rigorous", "\u0441\u0442\u0440\u043E\u0433\u0438\u0439, \u043E\u0441\u043D\u043E\u0432\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[\u02C8r\u026A\u0261.\u0259r.\u0259s]", "Rigorous QA validates all six hundred rows.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 rigor / rigour.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "sporadic", "\u044D\u043F\u0438\u0437\u043E\u0434\u0438\u0447\u0435\u0441\u043A\u0438\u0439, \u043D\u0435\u0440\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u044B\u0439", "[sp\u0259\u02C8r\xE6d.\u026Ak]", "Sporadic study leads to forgotten rules.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 consistent/regular.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "superfluous", "\u0438\u0437\u043B\u0438\u0448\u043D\u0438\u0439, \u043D\u0435\u043D\u0443\u0436\u043D\u044B\u0439", "[su\u02D0\u02C8p\u025C\u02D0.flu.\u0259s]", "Trim superfluous labels from the top bar.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C redundant.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "transient", "\u043F\u0440\u0435\u0445\u043E\u0434\u044F\u0449\u0438\u0439, \u043A\u0440\u0430\u0442\u043A\u043E\u0432\u0440\u0435\u043C\u0435\u043D\u043D\u044B\u0439", "[\u02C8tr\xE6n.zi.\u0259nt]", "Retry transient network failures gracefully.", "\u0427\u0430\u0441\u0442\u043E \u0432 \u043E\u0431\u043B\u0430\u0447\u043D\u043E\u0439 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u0438.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  // Устойчивые процессы, управление и право (25)
  ["en", "word", "C1", "accountability", "\u043F\u043E\u0434\u043E\u0442\u0447\u0451\u0442\u043D\u043E\u0441\u0442\u044C, \u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0441\u0442\u044C", "[\u0259\u02CCka\u028An.t\u0259\u02C8b\u026Al.\u0259.ti]", "Clear layers promote engineering accountability.", "\u041E\u0442 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0433\u043E accountable.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "anachronism", "\u0430\u043D\u0430\u0445\u0440\u043E\u043D\u0438\u0437\u043C, \u043F\u0435\u0440\u0435\u0436\u0438\u0442\u043E\u043A \u043F\u0440\u043E\u0448\u043B\u043E\u0433\u043E", "[\u0259\u02C8n\xE6k.r\u0259.n\u026A.z\u0259m]", "Manual server setup feels like an anachronism.", "\u041A\u043D\u0438\u0436\u043D\u0430\u044F \u0438 \u043F\u0443\u0431\u043B\u0438\u0446\u0438\u0441\u0442\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u043B\u0435\u043A\u0441\u0438\u043A\u0430.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "C1", "anomaly", "\u0430\u043D\u043E\u043C\u0430\u043B\u0438\u044F, \u043E\u0442\u043A\u043B\u043E\u043D\u0435\u043D\u0438\u0435", "[\u0259\u02C8n\u0252m.\u0259.li]", "Alerting detects any sudden traffic anomaly.", "\u041C\u043D. \u0447. \u2014 anomalies.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "ascertain", "\u0443\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0442\u044C, \u0434\u043E\u0441\u0442\u043E\u0432\u0435\u0440\u043D\u043E \u0432\u044B\u044F\u0441\u043D\u044F\u0442\u044C", "[\u02CC\xE6s.\u0259\u02C8te\u026An]", "Ascertain friendship before sending invites.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0441\u0438\u043D\u043E\u043D\u0438\u043C find out.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "caveat", "\u043E\u0433\u043E\u0432\u043E\u0440\u043A\u0430, \u043F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0435\u043D\u0438\u0435", "[\u02C8k\xE6v.i.\xE6t]", "One caveat is that SQLite serializes writes.", "\u0427\u0430\u0441\u0442\u043E \u0432 \u0442\u0435\u0445\u043D\u0438\u0447\u0435\u0441\u043A\u0438\u0445 \u043E\u0431\u0437\u043E\u0440\u0430\u0445.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "consolidate", "\u043A\u043E\u043D\u0441\u043E\u043B\u0438\u0434\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u0437\u0430\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C", "[k\u0259n\u02C8s\u0252l.\u026A.de\u026At]", "Evening review helps consolidate new words.", "Memory consolidation \u2014 \u0437\u0430\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u0438\u0435 \u0432 \u043F\u0430\u043C\u044F\u0442\u0438.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "contingency", "\u043D\u0435\u043F\u0440\u0435\u0434\u0432\u0438\u0434\u0435\u043D\u043D\u044B\u0439 \u0441\u043B\u0443\u0447\u0430\u0439, \u0440\u0435\u0437\u0435\u0440\u0432", "[k\u0259n\u02C8t\u026An.d\u0292\u0259n.si]", "Build a contingency plan for API outages.", "Collocation: contingency plan.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "dichotomy", "\u0434\u0438\u0445\u043E\u0442\u043E\u043C\u0438\u044F, \u0440\u0435\u0437\u043A\u043E\u0435 \u0434\u0435\u043B\u0435\u043D\u0438\u0435 \u043D\u0430\u0434\u0432\u043E\u0435", "[da\u026A\u02C8k\u0252t.\u0259.mi]", "Avoid a false dichotomy between speed and safety.", "\u0410\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "efficacy", "\u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C, \u0434\u0435\u0439\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0441\u0442\u044C", "[\u02C8ef.\u026A.k\u0259.si]", "Studies confirm the efficacy of active recall.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D \u043D\u0430\u0443\u043A\u0438 \u0438 \u043C\u0435\u0434\u0438\u0446\u0438\u043D\u044B.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "feasibility", "\u0432\u044B\u043F\u043E\u043B\u043D\u0438\u043C\u043E\u0441\u0442\u044C, \u0446\u0435\u043B\u0435\u0441\u043E\u043E\u0431\u0440\u0430\u0437\u043D\u043E\u0441\u0442\u044C", "[\u02CCfi\u02D0.z\u0259\u02C8b\u026Al.\u0259.ti]", "Assess technical feasibility before estimating.", "Collocation: feasibility study.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "governance", "\u0443\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435, \u0440\u0435\u0433\u043B\u0430\u043C\u0435\u043D\u0442\u0430\u0446\u0438\u044F", "[\u02C8\u0261\u028Cv.\u0259n.\u0259ns]", "Catalog governance keeps content accurate.", "Data/corporate governance.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "implication", "\u043F\u043E\u0441\u043B\u0435\u0434\u0441\u0442\u0432\u0438\u0435, \u0441\u043A\u0440\u044B\u0442\u044B\u0439 \u0432\u044B\u0432\u043E\u0434", "[\u02CC\u026Am.pl\u026A\u02C8ke\u026A.\u0283\u0259n]", "Consider the security implication of every change.", "Often plural: implications.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "mitigation", "\u0441\u043C\u044F\u0433\u0447\u0435\u043D\u0438\u0435, \u0441\u043D\u0438\u0436\u0435\u043D\u0438\u0435 \u0440\u0438\u0441\u043A\u0430", "[\u02CCm\u026At.\u026A\u02C8\u0261e\u026A.\u0283\u0259n]", "Risk mitigation starts with threat modeling.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 mitigate.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "nomenclature", "\u043D\u043E\u043C\u0435\u043D\u043A\u043B\u0430\u0442\u0443\u0440\u0430, \u0441\u0438\u0441\u0442\u0435\u043C\u0430 \u0442\u0435\u0440\u043C\u0438\u043D\u043E\u0432", "[n\u0259\u028A\u02C8men.kl\u0259.t\u0283\u0259r]", "Follow consistent nomenclature across endpoints.", "\u041D\u0430\u0443\u0447\u043D\u0430\u044F \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u043D\u0430\u044F \u043B\u0435\u043A\u0441\u0438\u043A\u0430.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "precedent", "\u043F\u0440\u0435\u0446\u0435\u0434\u0435\u043D\u0442", "[\u02C8pres.\u026A.d\u0259nt]", "Set a solid precedent for future sprints.", "Collocation: set a precedent.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "precursor", "\u043F\u0440\u0435\u0434\u0432\u0435\u0441\u0442\u043D\u0438\u043A, \u043F\u0440\u0435\u0434\u0448\u0435\u0441\u0442\u0432\u0435\u043D\u043D\u0438\u043A", "[\u02CCpri\u02D0\u02C8k\u025C\u02D0.s\u0259r]", "Prototype apps act as a precursor to v1.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: precursor to.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "proficiency", "\u0432\u044B\u0441\u043E\u043A\u043E\u0435 \u0432\u043B\u0430\u0434\u0435\u043D\u0438\u0435, \u043C\u0430\u0441\u0442\u0435\u0440\u0441\u0442\u0432\u043E", "[pr\u0259\u02C8f\u026A\u0283.\u0259n.si]", "Measure proficiency across listening and grammar.", "\u041E\u0442 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0433\u043E proficient.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "ramification", "\u0440\u0430\u0437\u0432\u0435\u0442\u0432\u043B\u0451\u043D\u043D\u043E\u0435 \u043F\u043E\u0441\u043B\u0435\u0434\u0441\u0442\u0432\u0438\u0435", "[\u02CCr\xE6m.\u026A.f\u026A\u02C8ke\u026A.\u0283\u0259n]", "Changing ID types has wide ramifications.", "\u041E\u0431\u044B\u0447\u043D\u043E \u043C\u043D. \u0447. \u2014 ramifications.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "rationale", "\u043E\u0431\u043E\u0441\u043D\u043E\u0432\u0430\u043D\u0438\u0435, \u043B\u043E\u0433\u0438\u043A\u0430 \u0440\u0435\u0448\u0435\u043D\u0438\u044F", "[\u02CCr\xE6\u0283.\u0259\u02C8n\u0251\u02D0l]", "Document the rationale behind every migration.", "Collocation: rationale for.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "reciprocity", "\u0432\u0437\u0430\u0438\u043C\u043D\u043E\u0441\u0442\u044C", "[\u02CCres.\u026A\u02C8pr\u0252s.\u0259.ti]", "Peer study groups rely on reciprocity.", "\u0410\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "repository", "\u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0435, \u0440\u0435\u043F\u043E\u0437\u0438\u0442\u043E\u0440\u0438\u0439", "[r\u026A\u02C8p\u0252z.\u026A.t\u0259r.i]", "Each repository encapsulates SQL queries.", "\u0412 \u0430\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u0435 \u0438 Git.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "synthesis", "\u0441\u0438\u043D\u0442\u0435\u0437, \u043E\u0431\u044A\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u0435", "[\u02C8s\u026An.\u03B8\u0259.s\u026As]", "Combine theory and practice in a clean synthesis.", "\u041C\u043D. \u0447. \u2014 syntheses.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "trajectory", "\u0442\u0440\u0430\u0435\u043A\u0442\u043E\u0440\u0438\u044F, \u0434\u0438\u043D\u0430\u043C\u0438\u043A\u0430 \u0440\u0430\u0437\u0432\u0438\u0442\u0438\u044F", "[tr\u0259\u02C8d\u0292ek.t\u0259r.i]", "Weekly charts show a positive learning trajectory.", "\u0422\u0430\u043A\u0436\u0435 \u043E \u0444\u0438\u0437\u0438\u043A\u0435 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "viability", "\u0436\u0438\u0437\u043D\u0435\u0441\u043F\u043E\u0441\u043E\u0431\u043D\u043E\u0441\u0442\u044C", "[\u02CCva\u026A.\u0259\u02C8b\u026Al.\u0259.ti]", "Tests confirm the viability of the design.", "\u041E\u0442 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0433\u043E viable.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "zeitgeist", "\u0434\u0443\u0445 \u0432\u0440\u0435\u043C\u0435\u043D\u0438", "[\u02C8tsa\u026At.\u0261a\u026Ast]", "Calm software reflects today\u2019s design zeitgeist.", "\u0417\u0430\u0438\u043C\u0441\u0442\u0432\u043E\u0432\u0430\u043D\u0438\u0435 \u0438\u0437 \u043D\u0435\u043C\u0435\u0446\u043A\u043E\u0433\u043E.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"]
];

// server/dal/catalog/enWordsC1Extra.ts
var EN_WORDS_C1_EXTRA = [
  ["en", "word", "C1", "aberration", "\u043E\u0442\u043A\u043B\u043E\u043D\u0435\u043D\u0438\u0435 \u043E\u0442 \u043D\u043E\u0440\u043C\u044B", "[\u02CC\xE6b.\u0259\u02C8re\u026A.\u0283\u0259n]", "Treat one poor score as a statistical aberration.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "abstain", "\u0432\u043E\u0437\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0442\u044C\u0441\u044F", "[\u0259b\u02C8ste\u026An]", "Abstain from editing generated tables by hand.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: abstain from.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "acumen", "\u043F\u0440\u043E\u043D\u0438\u0446\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C, \u0434\u0435\u043B\u043E\u0432\u0430\u044F \u0445\u0432\u0430\u0442\u043A\u0430", "[\u02C8\xE6k.j\u028A.m\u0259n]", "Technical acumen pairs well with clear prose.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "adroit", "\u043B\u043E\u0432\u043A\u0438\u0439, \u0443\u043C\u0435\u043B\u044B\u0439, \u0438\u0441\u043A\u0443\u0441\u043D\u044B\u0439", "[\u0259\u02C8dr\u0254\u026At]", "Her adroit explanation settled every doubt.", "\u041A\u043D\u0438\u0436\u043D\u044B\u0439 \u0441\u0438\u043D\u043E\u043D\u0438\u043C skillful.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "adversary", "\u043F\u0440\u043E\u0442\u0438\u0432\u043D\u0438\u043A, \u043E\u043F\u043F\u043E\u043D\u0435\u043D\u0442", "[\u02C8\xE6d.v\u0259.s\u0259r.i]", "A friendly adversary sharpens quiz recall.", "\u041C\u043D. \u0447. \u2014 adversaries.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "affinity", "\u0442\u044F\u0433\u043E\u0442\u0435\u043D\u0438\u0435, \u0440\u043E\u0434\u0441\u0442\u0432\u043E, \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u044C", "[\u0259\u02C8f\u026An.\u0259.ti]", "She has a natural affinity for Japanese syntax.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: affinity for / with.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "aggravate", "\u0443\u0441\u0443\u0433\u0443\u0431\u043B\u044F\u0442\u044C; \u0440\u0430\u0437\u0434\u0440\u0430\u0436\u0430\u0442\u044C", "[\u02C8\xE6\u0261.r\u0259.ve\u026At]", "Rushed refactors aggravate hidden regressions.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 exacerbate.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "alacrity", "\u0436\u0438\u0432\u043E\u0441\u0442\u044C, \u0433\u043E\u0442\u043E\u0432\u043D\u043E\u0441\u0442\u044C", "[\u0259\u02C8l\xE6k.r\u0259.ti]", "She accepted the rematch with alacrity.", "With alacrity \u2014 \u043E\u0445\u043E\u0442\u043D\u043E.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "allude", "\u043D\u0430\u043C\u0435\u043A\u0430\u0442\u044C, \u0441\u0441\u044B\u043B\u0430\u0442\u044C\u0441\u044F \u043A\u043E\u0441\u0432\u0435\u043D\u043D\u043E", "[\u0259\u02C8lu\u02D0d]", "The author alludes to classical memory research.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: allude to.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "altruistic", "\u0430\u043B\u044C\u0442\u0440\u0443\u0438\u0441\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439", "[\u02CC\xE6l.tru\u02C8\u026As.t\u026Ak]", "Open dictionaries reflect altruistic collaboration.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 selfish.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "amalgamate", "\u043E\u0431\u044A\u0435\u0434\u0438\u043D\u044F\u0442\u044C, \u0441\u043B\u0438\u0432\u0430\u0442\u044C", "[\u0259\u02C8m\xE6l.\u0261\u0259.me\u026At]", "Amalgamate duplicate word lists cleanly.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 amalgamation.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "ameliorate", "\u0443\u043B\u0443\u0447\u0448\u0430\u0442\u044C, \u0441\u043C\u044F\u0433\u0447\u0430\u0442\u044C", "[\u0259\u02C8mi\u02D0.li.\u0259.re\u026At]", "Hints ameliorate beginner frustration in typing.", "\u041E\u0447\u0435\u043D\u044C \u0444\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "amenity", "\u0443\u0434\u043E\u0431\u0441\u0442\u0432\u043E, \u043E\u0431\u044A\u0435\u043A\u0442 \u043A\u043E\u043C\u0444\u043E\u0440\u0442\u0430", "[\u0259\u02C8mi\u02D0.n\u0259.ti]", "Audio playback is a welcome study amenity.", "\u0427\u0430\u0449\u0435 \u0432\u043E \u043C\u043D. \u0447. \u2014 amenities.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "C1", "amiable", "\u043F\u0440\u0438\u0432\u0435\u0442\u043B\u0438\u0432\u044B\u0439, \u0434\u0440\u0443\u0436\u0435\u043B\u044E\u0431\u043D\u044B\u0439", "[\u02C8e\u026A.mi.\u0259.b\u0259l]", "An amiable mentor lowers speaking anxiety.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "analogous", "\u0430\u043D\u0430\u043B\u043E\u0433\u0438\u0447\u043D\u044B\u0439, \u0441\u0445\u043E\u0434\u043D\u044B\u0439", "[\u0259\u02C8n\xE6l.\u0259.\u0261\u0259s]", "Cloze tests are analogous to real reading.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: analogous to.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "ancillary", "\u0432\u0441\u043F\u043E\u043C\u043E\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u043F\u043E\u0431\u043E\u0447\u043D\u044B\u0439", "[\xE6n\u02C8s\u026Al.\u0259r.i]", "Keep ancillary helpers out of main routes.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "antithesis", "\u0430\u043D\u0442\u0438\u0442\u0435\u0437\u0430, \u043F\u0440\u043E\u0442\u0438\u0432\u043E\u043F\u043E\u043B\u043E\u0436\u043D\u043E\u0441\u0442\u044C", "[\xE6n\u02C8t\u026A\u03B8.\u0259.s\u026As]", "Cramming is the antithesis of spaced recall.", "\u041C\u043D. \u0447. \u2014 antitheses.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "apathy", "\u0430\u043F\u0430\u0442\u0438\u044F, \u0440\u0430\u0432\u043D\u043E\u0434\u0443\u0448\u0438\u0435", "[\u02C8\xE6p.\u0259.\u03B8i]", "Short varied games prevent study apathy.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "appease", "\u0443\u0441\u043F\u043E\u043A\u0430\u0438\u0432\u0430\u0442\u044C, \u0443\u043C\u0438\u0440\u043E\u0442\u0432\u043E\u0440\u044F\u0442\u044C", "[\u0259\u02C8pi\u02D0z]", "Do not write hacks just to appease a linter.", "\u041F\u0435\u0440\u0435\u0445\u043E\u0434\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "aptitude", "\u0441\u043F\u043E\u0441\u043E\u0431\u043D\u043E\u0441\u0442\u0438, \u0441\u043A\u043B\u043E\u043D\u043D\u043E\u0441\u0442\u044C", "[\u02C8\xE6p.t\u026A.tju\u02D0d]", "Curiosity often matters more than aptitude.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: aptitude for.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "manuscript", "\u0440\u0443\u043A\u043E\u043F\u0438\u0441\u044C", "[\u02C8m\xE6n.j\u028A.skr\u026Apt]", "The committee reviewed the final thesis manuscript carefully.", "\u0410\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "arcane", "\u043C\u0430\u043B\u043E\u043F\u043E\u043D\u044F\u0442\u043D\u044B\u0439, \u0442\u0430\u0439\u043D\u044B\u0439", "[\u0251\u02D0\u02C8ke\u026An]", "Prefer clear verbs over arcane jargon.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "arduous", "\u0442\u0440\u0443\u0434\u043D\u044B\u0439, \u0438\u0437\u043D\u0443\u0440\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[\u02C8\u0251\u02D0.dju.\u0259s]", "Mastering C1 nuance is rewarding, though arduous.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 demanding.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "assiduous", "\u0443\u0441\u0435\u0440\u0434\u043D\u044B\u0439, \u0441\u0442\u0430\u0440\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[\u0259\u02C8s\u026Ad.ju.\u0259s]", "Assiduous review outperforms fleeting talent.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 assiduously.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "assimilate", "\u0443\u0441\u0432\u0430\u0438\u0432\u0430\u0442\u044C, \u0430\u0441\u0441\u0438\u043C\u0438\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u0259\u02C8s\u026Am.\u026A.le\u026At]", "Assimilate new grammar through live writing.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 assimilation.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "attenuate", "\u043E\u0441\u043B\u0430\u0431\u043B\u044F\u0442\u044C, \u0441\u043D\u0438\u0436\u0430\u0442\u044C", "[\u0259\u02C8ten.ju.e\u026At]", "Long gaps attenuate freshly learned terms.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "audacious", "\u0441\u043C\u0435\u043B\u044B\u0439, \u0434\u0435\u0440\u0437\u043A\u0438\u0439", "[\u0254\u02D0\u02C8de\u026A.\u0283\u0259s]", "Shipping a full thesis app is an audacious goal.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 audacity.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "augment", "\u0434\u043E\u043F\u043E\u043B\u043D\u044F\u0442\u044C, \u0443\u0432\u0435\u043B\u0438\u0447\u0438\u0432\u0430\u0442\u044C", "[\u0254\u02D0\u0261\u02C8ment]", "CSV imports augment the offline core list.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 augmentation.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "auspicious", "\u0431\u043B\u0430\u0433\u043E\u043F\u0440\u0438\u044F\u0442\u043D\u044B\u0439, \u043C\u043D\u043E\u0433\u043E\u043E\u0431\u0435\u0449\u0430\u044E\u0449\u0438\u0439", "[\u0254\u02D0\u02C8sp\u026A\u0283.\u0259s]", "Clean passing tests are an auspicious start.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 inauspicious.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "austere", "\u0441\u0442\u0440\u043E\u0433\u0438\u0439, \u0430\u0441\u043A\u0435\u0442\u0438\u0447\u043D\u044B\u0439", "[\u0254\u02D0\u02C8st\u026A\u0259r]", "An austere layout directs focus to words.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "C1", "averse", "\u043D\u0435 \u0440\u0430\u0441\u043F\u043E\u043B\u043E\u0436\u0435\u043D\u043D\u044B\u0439, \u0438\u0437\u0431\u0435\u0433\u0430\u044E\u0449\u0438\u0439", "[\u0259\u02C8v\u025C\u02D0s]", "Be averse to shortcuts that hide bugs.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: averse to.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "axiom", "\u0430\u043A\u0441\u0438\u043E\u043C\u0430", "[\u02C8\xE6k.si.\u0259m]", "Active recall is an axiom of memory science.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "benevolent", "\u0434\u043E\u0431\u0440\u043E\u0436\u0435\u043B\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[b\u0259\u02C8nev.\u0259l.\u0259nt]", "A benevolent tutor critiques without shaming.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 malevolent.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "brevity", "\u043A\u0440\u0430\u0442\u043A\u043E\u0441\u0442\u044C, \u043B\u0430\u043A\u043E\u043D\u0438\u0447\u043D\u043E\u0441\u0442\u044C", "[\u02C8brev.\u0259.ti]", "Brevity makes grammar explanations memorable.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "buttress", "\u043F\u043E\u0434\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C, \u0443\u0441\u0438\u043B\u0438\u0432\u0430\u0442\u044C", "[\u02C8b\u028Ct.r\u0259s]", "Statistics buttress every claim in your thesis.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 bolster.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "caliber", "\u0443\u0440\u043E\u0432\u0435\u043D\u044C, \u043A\u0430\u043B\u0438\u0431\u0440 \u043A\u0430\u0447\u0435\u0441\u0442\u0432\u0430", "[\u02C8k\xE6l.\u026A.b\u0259r]", "Aim for diploma-caliber engineering quality.", "\u0411\u0440\u0438\u0442.: calibre.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "capricious", "\u043A\u0430\u043F\u0440\u0438\u0437\u043D\u044B\u0439, \u043D\u0435\u043F\u0440\u0435\u0434\u0441\u043A\u0430\u0437\u0443\u0435\u043C\u044B\u0439", "[k\u0259\u02C8pr\u026A\u0283.\u0259s]", "Avoid capricious timers that interrupt reading.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 caprice.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "catalyze", "\u043A\u0430\u0442\u0430\u043B\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u0443\u0441\u043A\u043E\u0440\u044F\u0442\u044C", "[\u02C8k\xE6t.\u0259l.a\u026Az]", "Immediate feedback catalyzes deeper retention.", "\u0411\u0440\u0438\u0442.: catalyse.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "causal", "\u043F\u0440\u0438\u0447\u0438\u043D\u043D\u043E-\u0441\u043B\u0435\u0434\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439", "[\u02C8k\u0254\u02D0.z\u0259l]", "Distinguish correlation from causal links.", "Causal relationship.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "censure", "\u043F\u043E\u0440\u0438\u0446\u0430\u0442\u044C; \u0441\u0442\u0440\u043E\u0433\u043E\u0435 \u043E\u0441\u0443\u0436\u0434\u0435\u043D\u0438\u0435", "[\u02C8sen.\u0283\u0259r]", "Reviewers censure unverified security claims.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 censor (\u0446\u0435\u043D\u0437\u0443\u0440\u0438\u0440\u043E\u0432\u0430\u0442\u044C).", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "cerebral", "\u0438\u043D\u0442\u0435\u043B\u043B\u0435\u043A\u0442\u0443\u0430\u043B\u044C\u043D\u044B\u0439, \u0440\u0430\u0441\u0441\u0443\u0434\u043E\u0447\u043D\u044B\u0439", "[\u02C8ser.\u0259.br\u0259l]", "Word construction feels calmly cerebral.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "chronicle", "\u043B\u0435\u0442\u043E\u043F\u0438\u0441\u044C; \u0445\u0440\u043E\u043D\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438 \u043E\u043F\u0438\u0441\u044B\u0432\u0430\u0442\u044C", "[\u02C8kr\u0252n.\u026A.k\u0259l]", "Session logs chronicle your steady growth.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "C1", "coalesce", "\u0441\u043B\u0438\u0432\u0430\u0442\u044C\u0441\u044F, \u043E\u0431\u044A\u0435\u0434\u0438\u043D\u044F\u0442\u044C\u0441\u044F", "[\u02CCk\u0259\u028A.\u0259\u02C8les]", "Words coalesce into fluency through usage.", "\u041A\u043D\u0438\u0436\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "codify", "\u043A\u043E\u0434\u0438\u0444\u0438\u0446\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u0441\u0438\u0441\u0442\u0435\u043C\u0430\u0442\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02C8k\u0259\u028A.d\u026A.fa\u026A]", "Codify validation rules inside pure helpers.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 codification.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "coerce", "\u043F\u0440\u0438\u043D\u0443\u0436\u0434\u0430\u0442\u044C", "[k\u0259\u028A\u02C8\u025C\u02D0s]", "Never coerce malformed input silently.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 coercion.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "cognitive", "\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u043A\u043E\u0433\u043D\u0438\u0442\u0438\u0432\u043D\u044B\u0439", "[\u02C8k\u0252\u0261.n\u0259.t\u026Av]", "Typo tolerance reduces unfair cognitive friction.", "Cognitive load.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "cohesion", "\u0441\u0432\u044F\u0437\u043D\u043E\u0441\u0442\u044C, \u0441\u043F\u043B\u043E\u0447\u0451\u043D\u043D\u043E\u0441\u0442\u044C", "[k\u0259\u028A\u02C8hi\u02D0.\u0292\u0259n]", "High module cohesion keeps code maintainable.", "\u0412 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u0438 \u0438 \u043B\u0438\u043D\u0433\u0432\u0438\u0441\u0442\u0438\u043A\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "commensurate", "\u0441\u043E\u0440\u0430\u0437\u043C\u0435\u0440\u043D\u044B\u0439, \u0441\u043E\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439", "[k\u0259\u02C8men.\u0283\u0259r.\u0259t]", "Earn XP commensurate with exercise difficulty.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: commensurate with.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "compendium", "\u043A\u043E\u043C\u043F\u0435\u043D\u0434\u0438\u0443\u043C, \u043F\u043E\u043B\u043D\u044B\u0439 \u0441\u0432\u043E\u0434", "[k\u0259m\u02C8pen.di.\u0259m]", "The catalog serves as a concise compendium.", "\u041C\u043D. \u0447. \u2014 compendiums / compendia.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "complacent", "\u0441\u0430\u043C\u043E\u0434\u043E\u0432\u043E\u043B\u044C\u043D\u044B\u0439, \u043F\u043E\u0447\u0438\u0432\u0430\u044E\u0449\u0438\u0439 \u043D\u0430 \u043B\u0430\u0432\u0440\u0430\u0445", "[k\u0259m\u02C8ple\u026A.s\u0259nt]", "Never grow complacent about error handling.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 complacency.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "compliant", "\u0441\u043E\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439 \u0442\u0440\u0435\u0431\u043E\u0432\u0430\u043D\u0438\u044F\u043C", "[k\u0259m\u02C8pla\u026A.\u0259nt]", "Ensure exports remain RFC-4180 compliant.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: compliant with.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "compound", "\u0443\u0441\u0443\u0433\u0443\u0431\u043B\u044F\u0442\u044C; \u0441\u043E\u0441\u0442\u0430\u0432\u043D\u043E\u0435 \u0441\u043B\u043E\u0432\u043E", "[k\u0259m\u02C8pa\u028And]", "Small delays compound across slow loops.", "\u041A\u0430\u043A \u0441\u0443\u0449. \u2014 \u0443\u0434\u0430\u0440\u0435\u043D\u0438\u0435 \u043D\u0430 1-\u0439 \u0441\u043B\u043E\u0433.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "concomitant", "\u0441\u043E\u043F\u0443\u0442\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439", "[k\u0259n\u02C8k\u0252m.\u026A.t\u0259nt]", "Fluency brings concomitant reading speed.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "conducive", "\u0441\u043F\u043E\u0441\u043E\u0431\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439", "[k\u0259n\u02C8dju\u02D0.s\u026Av]", "Quiet colors are conducive to deep focus.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: conducive to.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "conjecture", "\u0434\u043E\u0433\u0430\u0434\u043A\u0430, \u043F\u0440\u0435\u0434\u043F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435", "[k\u0259n\u02C8d\u0292ek.t\u0283\u0259r]", "Prefer tested facts over mere conjecture.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "conscientious", "\u0434\u043E\u0431\u0440\u043E\u0441\u043E\u0432\u0435\u0441\u0442\u043D\u044B\u0439, \u0432\u043D\u0438\u043C\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[\u02CCk\u0252n.\u0283i\u02C8en.\u0283\u0259s]", "Conscientious students verify edge cases.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 conscientiously.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "construe", "\u0442\u043E\u043B\u043A\u043E\u0432\u0430\u0442\u044C, \u0438\u043D\u0442\u0435\u0440\u043F\u0440\u0435\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[k\u0259n\u02C8stru\u02D0]", "Readers may construe vague labels differently.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "contentious", "\u0441\u043F\u043E\u0440\u043D\u044B\u0439, \u0432\u044B\u0437\u044B\u0432\u0430\u044E\u0449\u0438\u0439 \u0434\u0438\u0441\u043A\u0443\u0441\u0441\u0438\u044E", "[k\u0259n\u02C8ten.\u0283\u0259s]", "Word rankings remain a contentious topic.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "contextual", "\u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442\u0443\u0430\u043B\u044C\u043D\u044B\u0439", "[k\u0259n\u02C8teks.t\u0283u.\u0259l]", "Contextual clues sharpen active recall.", "\u041E\u0442 \u0441\u0443\u0449. context.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "contiguous", "\u0441\u043C\u0435\u0436\u043D\u044B\u0439, \u043D\u0435\u043F\u0440\u0435\u0440\u044B\u0432\u043D\u044B\u0439", "[k\u0259n\u02C8t\u026A\u0261.ju.\u0259s]", "Select a contiguous block for refactoring.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "convoluted", "\u0437\u0430\u043F\u0443\u0442\u0430\u043D\u043D\u044B\u0439, \u0443\u0441\u043B\u043E\u0436\u043D\u0451\u043D\u043D\u044B\u0439", "[\u02C8k\u0252n.v\u0259.lu\u02D0.t\u026Ad]", "Simplify convoluted forms into crisp steps.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 straightforward.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "corollary", "\u0441\u043B\u0435\u0434\u0441\u0442\u0432\u0438\u0435, \u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0432\u044B\u0432\u043E\u0434", "[k\u0259\u02C8r\u0252l.\u0259r.i]", "Clean separation brings testable corollaries.", "\u041C\u043D. \u0447. \u2014 corollaries.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "corpus", "\u043A\u043E\u0440\u043F\u0443\u0441 \u0442\u0435\u043A\u0441\u0442\u043E\u0432 (\u043B\u0438\u043D\u0433\u0432.)", "[\u02C8k\u0254\u02D0.p\u0259s]", "Frequency ranks derive from a vast corpus.", "\u041C\u043D. \u0447. \u2014 corpora.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "cryptic", "\u0437\u0430\u0433\u0430\u0434\u043E\u0447\u043D\u044B\u0439, \u043D\u0435\u044F\u0441\u043D\u044B\u0439", "[\u02C8kr\u026Ap.t\u026Ak]", "Replace cryptic codes with readable messages.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "culpable", "\u0432\u0438\u043D\u043E\u0432\u043D\u044B\u0439, \u0437\u0430\u0441\u043B\u0443\u0436\u0438\u0432\u0430\u044E\u0449\u0438\u0439 \u0443\u043F\u0440\u0451\u043A\u0430", "[\u02C8k\u028Cl.p\u0259.b\u0259l]", "Find the culpable line from the stack trace.", "\u042E\u0440\u0438\u0434\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0438 \u0444\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "cursory", "\u0431\u0435\u0433\u043B\u044B\u0439, \u043F\u043E\u0432\u0435\u0440\u0445\u043D\u043E\u0441\u0442\u043D\u044B\u0439", "[\u02C8k\u025C\u02D0.s\u0259r.i]", "A cursory glance often misses duplicate terms.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 thorough.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "dearth", "\u043D\u0435\u0445\u0432\u0430\u0442\u043A\u0430, \u0434\u0435\u0444\u0438\u0446\u0438\u0442", "[d\u025C\u02D0\u03B8]", "Earlier there was a dearth of curated words.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: dearth of.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "debilitate", "\u043E\u0441\u043B\u0430\u0431\u043B\u044F\u0442\u044C, \u0438\u0441\u0442\u043E\u0449\u0430\u0442\u044C", "[d\u026A\u02C8b\u026Al.\u026A.te\u026At]", "Unclear error states debilitate user trust.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "decipher", "\u0440\u0430\u0441\u0448\u0438\u0444\u0440\u043E\u0432\u044B\u0432\u0430\u0442\u044C, \u0440\u0430\u0437\u0431\u0438\u0440\u0430\u0442\u044C", "[d\u026A\u02C8sa\u026A.f\u0259r]", "Examples help decipher subtle idioms fast.", "\u041F\u0435\u0440\u0435\u0445\u043E\u0434\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "decisive", "\u0440\u0435\u0448\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439; \u0440\u0435\u0448\u0430\u044E\u0449\u0438\u0439", "[d\u026A\u02C8sa\u026A.s\u026Av]", "Testing is the decisive check before release.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 indecisive.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "deconstruct", "\u0440\u0430\u0437\u0431\u0438\u0440\u0430\u0442\u044C \u043D\u0430 \u0447\u0430\u0441\u0442\u0438, \u0430\u043D\u0430\u043B\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u0442\u044C", "[\u02CCdi\u02D0.k\u0259n\u02C8str\u028Ckt]", "Deconstruct dense paragraphs clause by clause.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 deconstruction.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "decouple", "\u0440\u0430\u0437\u0432\u044F\u0437\u044B\u0432\u0430\u0442\u044C, \u0440\u0430\u0437\u0434\u0435\u043B\u044F\u0442\u044C \u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E\u0441\u0442\u0438", "[di\u02D0\u02C8k\u028Cp.\u0259l]", "Decouple domain logic from Express handlers.", "\u041A\u043B\u044E\u0447\u0435\u0432\u043E\u0439 \u0442\u0435\u0440\u043C\u0438\u043D SoC.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "deference", "\u043F\u043E\u0447\u0442\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C, \u0443\u0432\u0430\u0436\u0435\u043D\u0438\u0435", "[\u02C8def.\u0259r.\u0259ns]", "In deference to clarity, avoid bloat.", "In deference to.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "defunct", "\u0443\u0441\u0442\u0430\u0440\u0435\u0432\u0448\u0438\u0439, \u043D\u0435\u0434\u0435\u0439\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439", "[d\u026A\u02C8f\u028C\u014Bkt]", "Delete defunct stubs after migrations pass.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 obsolete.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "deleterious", "\u0432\u0440\u0435\u0434\u043D\u044B\u0439, \u043F\u0430\u0433\u0443\u0431\u043D\u044B\u0439", "[\u02CCdel.\u026A\u02C8t\u026A\u0259.ri.\u0259s]", "Blocking loops are deleterious to Node.js speed.", "\u041E\u0447\u0435\u043D\u044C \u0444\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0441\u0438\u043D\u043E\u043D\u0438\u043C harmful.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "demarcate", "\u0440\u0430\u0437\u0433\u0440\u0430\u043D\u0438\u0447\u0438\u0432\u0430\u0442\u044C, \u043E\u0431\u043E\u0437\u043D\u0430\u0447\u0430\u0442\u044C \u0433\u0440\u0430\u043D\u0438\u0446\u0443", "[\u02C8di\u02D0.m\u0251\u02D0.ke\u026At]", "Clean interfaces demarcate each layer.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 demarcation.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "denote", "\u043E\u0431\u043E\u0437\u043D\u0430\u0447\u0430\u0442\u044C, \u043E\u0437\u043D\u0430\u0447\u0430\u0442\u044C", "[d\u026A\u02C8n\u0259\u028At]", "Tags denote whether an item is word or grammar.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 connote.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "deprecate", "\u043E\u0431\u044A\u044F\u0432\u043B\u044F\u0442\u044C \u0443\u0441\u0442\u0430\u0440\u0435\u0432\u0448\u0438\u043C", "[\u02C8dep.r\u0259.ke\u026At]", "Deprecate old helpers once replacements ship.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 deprecated.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "derivative", "\u043F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u043D\u044B\u0439; \u043F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u043D\u043E\u0435", "[d\u026A\u02C8r\u026Av.\u0259.t\u026Av]", "Save base lemmas alongside derivative forms.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 derive.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "desultory", "\u0431\u0435\u0441\u0441\u0438\u0441\u0442\u0435\u043C\u043D\u044B\u0439, \u043E\u0442\u0440\u044B\u0432\u043E\u0447\u043D\u044B\u0439", "[\u02C8des.\u0259l.t\u0259r.i]", "Desultory cramming fades within three days.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 methodical.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "deteriorate", "\u0443\u0445\u0443\u0434\u0448\u0430\u0442\u044C\u0441\u044F", "[d\u026A\u02C8t\u026A\u0259.ri.\u0259.re\u026At]", "Recall deteriorates without spaced intervals.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 deterioration.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "didactic", "\u043D\u0430\u0437\u0438\u0434\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u0443\u0447\u0435\u0431\u043D\u044B\u0439", "[da\u026A\u02C8d\xE6k.t\u026Ak]", "Keep feedback helpful rather than didactic.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "diffident", "\u0440\u043E\u0431\u043A\u0438\u0439, \u043D\u0435\u0443\u0432\u0435\u0440\u0435\u043D\u043D\u044B\u0439 \u0432 \u0441\u0435\u0431\u0435", "[\u02C8d\u026Af.\u026A.d\u0259nt]", "Private typing rounds help diffident learners.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 confident.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "digress", "\u043E\u0442\u0432\u043B\u0435\u043A\u0430\u0442\u044C\u0441\u044F, \u043E\u0442\u0445\u043E\u0434\u0438\u0442\u044C \u043E\u0442 \u0442\u0435\u043C\u044B", "[da\u026A\u02C8\u0261res]", "Stay concise and do not digress in defense.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 digression.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "discerning", "\u0432\u0437\u044B\u0441\u043A\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u043F\u0440\u043E\u043D\u0438\u0446\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[d\u026A\u02C8s\u025C\u02D0.n\u026A\u014B]", "Discerning reviewers spot shallow quiz options.", "\u041E\u0442 \u0433\u043B\u0430\u0433\u043E\u043B\u0430 discern.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "disparate", "\u0440\u0430\u0437\u043D\u043E\u0440\u043E\u0434\u043D\u044B\u0439, \u043D\u0435\u0441\u043E\u043F\u043E\u0441\u0442\u0430\u0432\u0438\u043C\u044B\u0439", "[\u02C8d\u026As.p\u0259r.\u0259t]", "Avoid mixing disparate kinds in quiz options.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "disposition", "\u0441\u043A\u043B\u0430\u0434 \u0445\u0430\u0440\u0430\u043A\u0442\u0435\u0440\u0430, \u043F\u0440\u0435\u0434\u0440\u0430\u0441\u043F\u043E\u043B\u043E\u0436\u0435\u043D\u043D\u043E\u0441\u0442\u044C", "[\u02CCd\u026As.p\u0259\u02C8z\u026A\u0283.\u0259n]", "A calm disposition aids exam performance.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "diverge", "\u0440\u0430\u0441\u0445\u043E\u0434\u0438\u0442\u044C\u0441\u044F", "[da\u026A\u02C8v\u025C\u02D0d\u0292]", "Formal prose and slang often diverge sharply.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 converge.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "dogmatic", "\u0434\u043E\u0433\u043C\u0430\u0442\u0438\u0447\u043D\u044B\u0439, \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u0447\u043D\u044B\u0439", "[d\u0252\u0261\u02C8m\xE6t.\u026Ak]", "Stay pragmatic rather than dogmatic about rules.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 flexible.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "dormant", "\u0441\u043F\u044F\u0449\u0438\u0439, \u043D\u0435\u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0439", "[\u02C8d\u0254\u02D0.m\u0259nt]", "Review dormant cards marked overdue first.", "\u0412 \u0431\u0438\u043E\u043B\u043E\u0433\u0438\u0438 \u0438 IT.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "ebullient", "\u043A\u0438\u043F\u0443\u0447\u0438\u0439, \u0432\u043E\u0441\u0442\u043E\u0440\u0436\u0435\u043D\u043D\u044B\u0439", "[\u026A\u02C8b\u028Al.j\u0259nt]", "Keep the tone calm rather than ebullient.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "eclectic", "\u044D\u043A\u043B\u0435\u043A\u0442\u0438\u0447\u043D\u044B\u0439, \u0440\u0430\u0437\u043D\u043E\u043E\u0431\u0440\u0430\u0437\u043D\u044B\u0439", "[\u026A\u02C8klek.t\u026Ak]", "Read eclectic essays to broaden register.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "C1", "echelon", "\u044D\u0448\u0435\u043B\u043E\u043D, \u0443\u0440\u043E\u0432\u0435\u043D\u044C \u0438\u0435\u0440\u0430\u0440\u0445\u0438\u0438", "[\u02C8e\u0283.\u0259.l\u0252n]", "Reach the upper echelon of academic reading.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "edify", "\u043D\u0430\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C, \u043F\u0440\u043E\u0441\u0432\u0435\u0449\u0430\u0442\u044C", "[\u02C8ed.\u026A.fa\u026A]", "Examples edify far better than bare glosses.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 edifying.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "elicit", "\u0432\u044B\u0437\u044B\u0432\u0430\u0442\u044C, \u0438\u0437\u0432\u043B\u0435\u043A\u0430\u0442\u044C (\u043E\u0442\u0432\u0435\u0442)", "[\u026A\u02C8l\u026As.\u026At]", "Good prompts elicit exact active recall.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 illicit (\u043D\u0435\u0437\u0430\u043A\u043E\u043D\u043D\u044B\u0439)!", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "empiricism", "\u044D\u043C\u043F\u0438\u0440\u0438\u0437\u043C", "[\u026Am\u02C8p\u026Ar.\u026A.s\u026A.z\u0259m]", "Strict empiricism demands measurable proof over intuition.", "\u0424\u0438\u043B\u043E\u0441\u043E\u0444\u0441\u043A\u0438\u0439 \u0438 \u043D\u0430\u0443\u0447\u043D\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "encapsulate", "\u0438\u043D\u043A\u0430\u043F\u0441\u0443\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u0437\u0430\u043A\u043B\u044E\u0447\u0430\u0442\u044C \u0432 \u0441\u0435\u0431\u0435", "[\u026An\u02C8k\xE6p.sj\u028A.le\u026At]", "Repositories encapsulate raw SQL statements.", "\u041A\u043B\u044E\u0447\u0435\u0432\u043E\u0439 \u043F\u0440\u0438\u043D\u0446\u0438\u043F \u041E\u041E\u041F.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "encompass", "\u043E\u0445\u0432\u0430\u0442\u044B\u0432\u0430\u0442\u044C", "[\u026An\u02C8k\u028Cm.p\u0259s]", "The catalog encompasses five CEFR tiers.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 cover / include.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "endemic", "\u0445\u0430\u0440\u0430\u043A\u0442\u0435\u0440\u043D\u044B\u0439 \u0434\u043B\u044F \u0441\u0440\u0435\u0434\u044B, \u044D\u043D\u0434\u0435\u043C\u0438\u0447\u043D\u044B\u0439", "[en\u02C8dem.\u026Ak]", "False friends are endemic among related languages.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "enervate", "\u043B\u0438\u0448\u0430\u0442\u044C \u0441\u0438\u043B, \u043E\u0441\u043B\u0430\u0431\u043B\u044F\u0442\u044C", "[\u02C8en.\u0259.ve\u026At]", "Cluttered screens enervate sustained attention.", "\u041A\u043D\u0438\u0436\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "enumerate", "\u043F\u0435\u0440\u0435\u0447\u0438\u0441\u043B\u044F\u0442\u044C", "[\u026A\u02C8nju\u02D0.m\u0259.re\u026At]", "Enumerate every changed module in your report.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 enumeration.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "equanimity", "\u043D\u0435\u0432\u043E\u0437\u043C\u0443\u0442\u0438\u043C\u043E\u0441\u0442\u044C, \u0441\u043F\u043E\u043A\u043E\u0439\u0441\u0442\u0432\u0438\u0435", "[\u02CCek.w\u0259\u02C8n\u026Am.\u0259.ti]", "Meet tough questions with calm equanimity.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "equitable", "\u0441\u043F\u0440\u0430\u0432\u0435\u0434\u043B\u0438\u0432\u044B\u0439, \u0440\u0430\u0432\u043D\u043E\u043F\u0440\u0430\u0432\u043D\u044B\u0439", "[\u02C8ek.w\u026A.t\u0259.b\u0259l]", "Ensure equitable scoring across modes.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 equity.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "eradicate", "\u0438\u0441\u043A\u043E\u0440\u0435\u043D\u044F\u0442\u044C, \u0443\u0441\u0442\u0440\u0430\u043D\u044F\u0442\u044C \u043F\u043E\u043B\u043D\u043E\u0441\u0442\u044C\u044E", "[\u026A\u02C8r\xE6d.\u026A.ke\u026At]", "Strict checks eradicate duplicate seed rows.", "\u041F\u0435\u0440\u0435\u0445\u043E\u0434\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "erratic", "\u043D\u0435\u0441\u0442\u0430\u0431\u0438\u043B\u044C\u043D\u044B\u0439, \u0445\u0430\u043E\u0442\u0438\u0447\u043D\u044B\u0439", "[\u026A\u02C8r\xE6t.\u026Ak]", "Erratic study schedules slow down SM-2 growth.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 erratically.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "erudite", "\u044D\u0440\u0443\u0434\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439, \u0443\u0447\u0451\u043D\u044B\u0439", "[\u02C8er.j\u028A.da\u026At]", "Erudite prose favors exact words over filler.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 erudition.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "eschew", "\u0438\u0437\u0431\u0435\u0433\u0430\u0442\u044C, \u0441\u0442\u043E\u0440\u043E\u043D\u0438\u0442\u044C\u0441\u044F", "[\u026As\u02C8t\u0283u\u02D0]", "Eschew vague buzzwords in academic defense.", "\u041A\u043D\u0438\u0436\u043D\u044B\u0439 \u0441\u0438\u043D\u043E\u043D\u0438\u043C avoid.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "esoteric", "\u0443\u0437\u043A\u043E\u0441\u043F\u0435\u0446\u0438\u0430\u043B\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439, \u044D\u0437\u043E\u0442\u0435\u0440\u0438\u0447\u0435\u0441\u043A\u0438\u0439", "[\u02CCi\u02D0.s\u0259\u02C8ter.\u026Ak]", "Master core verbs before esoteric terminology.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 mainstream.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "evince", "\u043E\u0431\u043D\u0430\u0440\u0443\u0436\u0438\u0432\u0430\u0442\u044C, \u043F\u0440\u043E\u044F\u0432\u043B\u044F\u0442\u044C", "[\u026A\u02C8v\u026Ans]", "Passing tests evince careful craftsmanship.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "evoke", "\u0432\u044B\u0437\u044B\u0432\u0430\u0442\u044C (\u043E\u0431\u0440\u0430\u0437, \u0430\u0441\u0441\u043E\u0446\u0438\u0430\u0446\u0438\u044E)", "[\u026A\u02C8v\u0259\u028Ak]", "Vivid examples evoke lasting memory traces.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 evocation.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "exacting", "\u0442\u0440\u0435\u0431\u043E\u0432\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u0441\u0442\u0440\u043E\u0433\u0438\u0439", "[\u026A\u0261\u02C8z\xE6k.t\u026A\u014B]", "Apply exacting standards to catalog data.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "exemplary", "\u043E\u0431\u0440\u0430\u0437\u0446\u043E\u0432\u044B\u0439, \u043F\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[\u026A\u0261\u02C8zem.pl\u0259r.i]", "Modular architecture provides an exemplary guide.", "\u041E\u0442 \u0441\u0443\u0449. example.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "exemplify", "\u0441\u043B\u0443\u0436\u0438\u0442\u044C \u043F\u0440\u0438\u043C\u0435\u0440\u043E\u043C", "[\u026A\u0261\u02C8zem.pl\u026A.fa\u026A]", "These cards exemplify real native register.", "\u041F\u0435\u0440\u0435\u0445\u043E\u0434\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "exonerate", "\u043E\u043F\u0440\u0430\u0432\u0434\u044B\u0432\u0430\u0442\u044C, \u0441\u043D\u0438\u043C\u0430\u0442\u044C \u0432\u0438\u043D\u0443", "[\u026A\u0261\u02C8z\u0252n.\u0259.re\u026At]", "Logs exonerate the API when input is invalid.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "exorbitant", "\u0447\u0440\u0435\u0437\u043C\u0435\u0440\u043D\u044B\u0439 (\u043E \u0446\u0435\u043D\u0435, \u043D\u0430\u0433\u0440\u0443\u0437\u043A\u0435)", "[\u026A\u0261\u02C8z\u0254\u02D0.b\u026A.t\u0259nt]", "Avoid exorbitant payload sizes on mobile.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "expedite", "\u0443\u0441\u043A\u043E\u0440\u044F\u0442\u044C, \u0441\u043E\u0434\u0435\u0439\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C", "[\u02C8ek.sp\u0259.da\u026At]", "Batch import expedites building a personal deck.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 accelerate.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "explicitly", "\u044F\u0432\u043D\u043E, \u043D\u0435\u0434\u0432\u0443\u0441\u043C\u044B\u0441\u043B\u0435\u043D\u043D\u043E", "[\u026Ak\u02C8spl\u026As.\u026At.li]", "Document every assumption explicitly in README.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 implicitly.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "extant", "\u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0432\u0448\u0438\u0439\u0441\u044F, \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439", "[ek\u02C8st\xE6nt]", "Preserve extant user progress during upgrades.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "extenuate", "\u0441\u043C\u044F\u0433\u0447\u0430\u0442\u044C (\u0432\u0438\u043D\u0443, \u043E\u0431\u0441\u0442\u043E\u044F\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u043E)", "[\u026Ak\u02C8sten.ju.e\u026At]", "Clear hints extenuate minor spelling slips.", "Extenuating circumstances.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "extraneous", "\u043F\u043E\u0441\u0442\u043E\u0440\u043E\u043D\u043D\u0438\u0439, \u043B\u0438\u0448\u043D\u0438\u0439", "[\u026Ak\u02C8stre\u026A.ni.\u0259s]", "Strip extraneous punctuation before grading.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 irrelevant.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "facet", "\u0433\u0440\u0430\u043D\u044C, \u0430\u0441\u043F\u0435\u043A\u0442", "[\u02C8f\xE6s.\u026At]", "Test every facet of the practice arena.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 aspect.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "fallacy", "\u043B\u043E\u0436\u043D\u044B\u0439 \u0432\u044B\u0432\u043E\u0434, \u0441\u043E\u0444\u0438\u0437\u043C", "[\u02C8f\xE6l.\u0259.si]", "Thinking more cramming works is a fallacy.", "\u041C\u043D. \u0447. \u2014 fallacies.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "fallible", "\u0441\u043A\u043B\u043E\u043D\u043D\u044B\u0439 \u043A \u043E\u0448\u0438\u0431\u043A\u0430\u043C", "[\u02C8f\xE6l.\u0259.b\u0259l]", "Manual grading is fallible without clear rubrics.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 infallible.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "fathom", "\u043F\u043E\u0441\u0442\u0438\u0433\u0430\u0442\u044C, \u043F\u043E\u043D\u0438\u043C\u0430\u0442\u044C \u0433\u043B\u0443\u0431\u043E\u043A\u043E", "[\u02C8f\xE6\xF0.\u0259m]", "Read aloud to fathom subtle sentence rhythm.", "\u041E\u0431\u044B\u0447\u043D\u043E \u0432 \u043E\u0442\u0440\u0438\u0446\u0430\u043D\u0438\u044F\u0445.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "viable", "\u0436\u0438\u0437\u043D\u0435\u0441\u043F\u043E\u0441\u043E\u0431\u043D\u044B\u0439", "[\u02C8va\u026A.\u0259.b\u0259l]", "Incremental delivery proved the most viable thesis strategy.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "fervent", "\u043F\u044B\u043B\u043A\u0438\u0439, \u0441\u0442\u0440\u0430\u0441\u0442\u043D\u044B\u0439", "[\u02C8f\u025C\u02D0.v\u0259nt]", "A fervent curiosity sustains lifelong reading.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "flagrant", "\u0432\u043E\u043F\u0438\u044E\u0449\u0438\u0439, \u043E\u0447\u0435\u0432\u0438\u0434\u043D\u044B\u0439", "[\u02C8fle\u026A.\u0261r\u0259nt]", "Tests catch flagrant count mismatches instantly.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "fortify", "\u0443\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C", "[\u02C8f\u0254\u02D0.t\u026A.fa\u026A]", "Cloze tasks fortify contextual understanding.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 fortification.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "fortuitous", "\u0441\u0447\u0430\u0441\u0442\u043B\u0438\u0432\u044B\u0439, \u0441\u043B\u0443\u0447\u0430\u0439\u043D\u044B\u0439", "[f\u0254\u02D0\u02C8tju\u02D0.\u026A.t\u0259s]", "Discovering this book was purely fortuitous.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "frugal", "\u0431\u0435\u0440\u0435\u0436\u043B\u0438\u0432\u044B\u0439, \u044D\u043A\u043E\u043D\u043E\u043C\u043D\u044B\u0439", "[\u02C8fru\u02D0.\u0261\u0259l]", "Stay frugal with memory and DOM nodes.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 frugality.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "galvanize", "\u0432\u0434\u043E\u0445\u043D\u043E\u0432\u043B\u044F\u0442\u044C, \u043F\u043E\u0431\u0443\u0436\u0434\u0430\u0442\u044C \u043A \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044E", "[\u02C8\u0261\xE6l.v\u0259.na\u026Az]", "Visible mastery streaks galvanize daily return.", "\u0411\u0440\u0438\u0442.: galvanise.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "germane", "\u0443\u043C\u0435\u0441\u0442\u043D\u044B\u0439, \u043E\u0442\u043D\u043E\u0441\u044F\u0449\u0438\u0439\u0441\u044F \u043A \u0434\u0435\u043B\u0443", "[d\u0292\u025C\u02D0\u02C8me\u026An]", "Cite only facts germane to the defense.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: germane to.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "gloss", "\u043F\u043E\u044F\u0441\u043D\u0435\u043D\u0438\u0435, \u0433\u043B\u043E\u0441\u0441\u0430; \u0437\u0430\u043C\u0430\u043B\u0447\u0438\u0432\u0430\u0442\u044C", "[\u0261l\u0252s]", "Do not gloss over failing test assertions.", "Gloss over \u2014 \u043E\u0431\u0445\u043E\u0434\u0438\u0442\u044C \u043C\u043E\u043B\u0447\u0430\u043D\u0438\u0435\u043C.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "gregarious", "\u043E\u0431\u0449\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[\u0261r\u026A\u02C8\u0261e\u0259.ri.\u0259s]", "Gregarious learners thrive in WebSocket duels.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "hackneyed", "\u0438\u0437\u0431\u0438\u0442\u044B\u0439, \u0431\u0430\u043D\u0430\u043B\u044C\u043D\u044B\u0439", "[\u02C8h\xE6k.nid]", "Replace hackneyed examples with authentic prose.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 clich\xE9.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "harbinger", "\u043F\u0440\u0435\u0434\u0432\u0435\u0441\u0442\u043D\u0438\u043A", "[\u02C8h\u0251\u02D0.b\u026An.d\u0292\u0259r]", "Passing lint is a harbinger of a clean build.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: harbinger of.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "hegemony", "\u0433\u0435\u0433\u0435\u043C\u043E\u043D\u0438\u044F, \u0433\u043E\u0441\u043F\u043E\u0434\u0441\u0442\u0432\u043E", "[h\u026A\u02C8\u0261em.\u0259.ni]", "English holds wide hegemony in scientific papers.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "C1", "heterogeneous", "\u0440\u0430\u0437\u043D\u043E\u0440\u043E\u0434\u043D\u044B\u0439, \u0433\u0435\u0442\u0435\u0440\u043E\u0433\u0435\u043D\u043D\u044B\u0439", "[\u02CChet.\u0259r.\u0259\u02C8d\u0292i\u02D0.ni.\u0259s]", "Unify heterogeneous CSV schemas on import.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 homogeneous.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "homogeneous", "\u043E\u0434\u043D\u043E\u0440\u043E\u0434\u043D\u044B\u0439, \u0433\u043E\u043C\u043E\u0433\u0435\u043D\u043D\u044B\u0439", "[\u02CCh\u0252m.\u0259\u02C8d\u0292i\u02D0.ni.\u0259s]", "Keep quiz option kinds homogeneous.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 heterogeneous.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "hyperbole", "\u043F\u0440\u0435\u0443\u0432\u0435\u043B\u0438\u0447\u0435\u043D\u0438\u0435, \u0433\u0438\u043F\u0435\u0440\u0431\u043E\u043B\u0430", "[ha\u026A\u02C8p\u025C\u02D0.b\u0259.li]", "Avoid hyperbole when summarizing test results.", "\u0423\u0434\u0430\u0440\u0435\u043D\u0438\u0435 \u043D\u0430 2-\u0439 \u0441\u043B\u043E\u0433!", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "idiosyncratic", "\u0441\u0432\u043E\u0435\u043E\u0431\u0440\u0430\u0437\u043D\u044B\u0439, \u043F\u0440\u0438\u0441\u0443\u0449\u0438\u0439 \u0442\u043E\u043B\u044C\u043A\u043E \u0434\u0430\u043D\u043D\u043E\u043C\u0443", "[\u02CC\u026Ad.i.\u0259.s\u026A\u014B\u02C8kr\xE6t.\u026Ak]", "Idioms often carry idiosyncratic prepositions.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 idiosyncrasy.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "ignominious", "\u043F\u043E\u0437\u043E\u0440\u043D\u044B\u0439, \u0443\u043D\u0438\u0437\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[\u02CC\u026A\u0261.n\u0259\u02C8m\u026An.i.\u0259s]", "Careful rehearsal prevents an ignominious demo.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "immutability", "\u043D\u0435\u0438\u0437\u043C\u0435\u043D\u044F\u0435\u043C\u043E\u0441\u0442\u044C", "[\u026A\u02CCmju\u02D0.t\u0259\u02C8b\u026Al.\u0259.ti]", "Immutability prevents subtle React state bugs.", "\u041E\u0442 \u043F\u0440\u0438\u043B. immutable.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "impeccable", "\u0431\u0435\u0437\u0443\u043F\u0440\u0435\u0447\u043D\u044B\u0439", "[\u026Am\u02C8pek.\u0259.b\u0259l]", "Aim for impeccable spelling on typing rounds.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 flawless.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "impede", "\u043F\u0440\u0435\u043F\u044F\u0442\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C, \u0437\u0430\u0442\u0440\u0443\u0434\u043D\u044F\u0442\u044C", "[\u026Am\u02C8pi\u02D0d]", "Bad UX flows impede daily study consistency.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 hinder.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "impervious", "\u043D\u0435\u0432\u043E\u0441\u043F\u0440\u0438\u0438\u043C\u0447\u0438\u0432\u044B\u0439, \u043D\u0435\u0443\u044F\u0437\u0432\u0438\u043C\u044B\u0439", "[\u026Am\u02C8p\u025C\u02D0.vi.\u0259s]", "Parameterized SQL is impervious to injection.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: impervious to.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "impetus", "\u0438\u043C\u043F\u0443\u043B\u044C\u0441, \u0441\u0442\u0438\u043C\u0443\u043B", "[\u02C8\u026Am.p\u0259.t\u0259s]", "The upcoming thesis provides strong impetus.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: impetus for / to.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "implacable", "\u043D\u0435\u0443\u043C\u043E\u043B\u0438\u043C\u044B\u0439, \u043D\u0435\u043F\u0440\u0435\u043A\u043B\u043E\u043D\u043D\u044B\u0439", "[\u026Am\u02C8pl\xE6k.\u0259.b\u0259l]", "Automated compilers remain implacable judges.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "impromptu", "\u044D\u043A\u0441\u043F\u0440\u043E\u043C\u0442; \u0438\u043C\u043F\u0440\u043E\u0432\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439", "[\u026Am\u02C8pr\u0252mp.tju\u02D0]", "Practice impromptu speaking for two minutes daily.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u0438 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "impugn", "\u043E\u0441\u043F\u0430\u0440\u0438\u0432\u0430\u0442\u044C, \u0441\u0442\u0430\u0432\u0438\u0442\u044C \u043F\u043E\u0434 \u0441\u043E\u043C\u043D\u0435\u043D\u0438\u0435", "[\u026Am\u02C8pju\u02D0n]", "Without data, critics may impugn your claim.", "\u0411\u0443\u043A\u0432\u0430 g \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F!", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "inchoate", "\u0437\u0430\u0447\u0430\u0442\u043E\u0447\u043D\u044B\u0439, \u043D\u0435\u0441\u0444\u043E\u0440\u043C\u0438\u0440\u043E\u0432\u0430\u0432\u0448\u0438\u0439\u0441\u044F", "[\u026An\u02C8k\u0259\u028A.\u0259t]", "Refine inchoate ideas into testable specs.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "incisive", "\u043F\u0440\u043E\u043D\u0438\u0446\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u043C\u0435\u0442\u043A\u0438\u0439, \u043E\u0441\u0442\u0440\u044B\u0439", "[\u026An\u02C8sa\u026A.s\u026Av]", "Incisive critiques accelerate software quality.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 astute.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "incontrovertible", "\u043D\u0435\u043E\u0441\u043F\u043E\u0440\u0438\u043C\u044B\u0439, \u0431\u0435\u0441\u0441\u043F\u043E\u0440\u043D\u044B\u0439", "[\u02CC\u026An.k\u0252n.tr\u0259\u02C8v\u025C\u02D0.t\u0259.b\u0259l]", "Unit test logs offer incontrovertible proof.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "incumbent", "\u0434\u0435\u0439\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439; \u043B\u0435\u0436\u0430\u0449\u0438\u0439 \u043A\u0430\u043A \u0434\u043E\u043B\u0433", "[\u026An\u02C8k\u028Cm.b\u0259nt]", "It is incumbent on us to secure user data.", "Incumbent upon/on sb to.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "indefatigable", "\u043D\u0435\u0443\u0442\u043E\u043C\u0438\u043C\u044B\u0439", "[\u02CC\u026An.d\u026A\u02C8f\xE6t.\u026A.\u0261\u0259.b\u0259l]", "Indefatigable curiosity drives real mastery.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "indelible", "\u043D\u0435\u0438\u0437\u0433\u043B\u0430\u0434\u0438\u043C\u044B\u0439", "[\u026An\u02C8del.\u0259.b\u0259l]", "Vivid stories leave an indelible mark on recall.", "Indelible impression.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "indiscriminate", "\u043D\u0435\u0440\u0430\u0437\u0431\u043E\u0440\u0447\u0438\u0432\u044B\u0439, \u0431\u0435\u0441\u043F\u043E\u0440\u044F\u0434\u043E\u0447\u043D\u044B\u0439", "[\u02CC\u026An.d\u026A\u02C8skr\u026Am.\u026A.n\u0259t]", "Avoid indiscriminate imports of noisy slang.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "elicitation", "\u0432\u044B\u044F\u0432\u043B\u0435\u043D\u0438\u0435, \u0438\u0437\u0432\u043B\u0435\u0447\u0435\u043D\u0438\u0435", "[i\u02CCl\u026As.\u026A\u02C8te\u026A.\u0283\u0259n]", "Cloze tasks improve active memory elicitation during practice.", "\u0410\u043A\u0430\u0434\u0435\u043C\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0438 \u043A\u043E\u0433\u043D\u0438\u0442\u0438\u0432\u043D\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "ineffable", "\u043D\u0435\u0432\u044B\u0440\u0430\u0437\u0438\u043C\u044B\u0439 \u0441\u043B\u043E\u0432\u0430\u043C\u0438", "[\u026An\u02C8ef.\u0259.b\u0259l]", "Autumn dusk in Kyoto holds ineffable calm.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "C1", "inert", "\u0438\u043D\u0435\u0440\u0442\u043D\u044B\u0439, \u043F\u0430\u0441\u0441\u0438\u0432\u043D\u044B\u0439", "[\u026A\u02C8n\u025C\u02D0t]", "Turn inert notes into live interactive drills.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 active.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "inexorable", "\u043D\u0435\u0443\u043C\u043E\u043B\u0438\u043C\u044B\u0439, \u043D\u0435\u043E\u0442\u0432\u0440\u0430\u0442\u0438\u043C\u044B\u0439", "[\u026An\u02C8ek.s\u0259r.\u0259.b\u0259l]", "Progress feels inexorable with daily spacing.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "infallible", "\u0431\u0435\u0437\u043E\u0448\u0438\u0431\u043E\u0447\u043D\u044B\u0439", "[\u026An\u02C8f\xE6l.\u0259.b\u0259l]", "No single static list is infallible.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 fallible.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "infinitesimal", "\u0431\u0435\u0441\u043A\u043E\u043D\u0435\u0447\u043D\u043E \u043C\u0430\u043B\u044B\u0439", "[\u02CC\u026An.f\u026An.\u026A\u02C8tes.\u026A.m\u0259l]", "The latency overhead is infinitesimal.", "\u0424\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "inordinate", "\u0447\u0440\u0435\u0437\u043C\u0435\u0440\u043D\u044B\u0439", "[\u026An\u02C8\u0254\u02D0.d\u026A.n\u0259t]", "Skip inordinate complexity in core services.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "inscrutable", "\u043D\u0435\u043F\u043E\u0441\u0442\u0438\u0436\u0438\u043C\u044B\u0439, \u0437\u0430\u0433\u0430\u0434\u043E\u0447\u043D\u044B\u0439", "[\u026An\u02C8skru\u02D0.t\u0259.b\u0259l]", "Never leave inscrutable error messages in UI.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "insidious", "\u043A\u043E\u0432\u0430\u0440\u043D\u044B\u0439, \u043D\u0435\u0437\u0430\u043C\u0435\u0442\u043D\u043E \u0432\u0440\u0435\u0434\u043D\u044B\u0439", "[\u026An\u02C8s\u026Ad.i.\u0259s]", "Silent duplicate bugs are insidious.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "instantiate", "\u0441\u043E\u0437\u0434\u0430\u0432\u0430\u0442\u044C \u044D\u043A\u0437\u0435\u043C\u043F\u043B\u044F\u0440", "[\u026An\u02C8st\xE6n.\u0283i.e\u026At]", "Instantiate the database once per process.", "\u0422\u0435\u0440\u043C\u0438\u043D \u041E\u041E\u041F.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "intractable", "\u0442\u0440\u0443\u0434\u043D\u043E\u0440\u0430\u0437\u0440\u0435\u0448\u0438\u043C\u044B\u0439", "[\u026An\u02C8tr\xE6k.t\u0259.b\u0259l]", "Divide intractable problems into small steps.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "intrepid", "\u0431\u0435\u0441\u0441\u0442\u0440\u0430\u0448\u043D\u044B\u0439", "[\u026An\u02C8trep.\u026Ad]", "Intrepid learners speak before feeling ready.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "inundate", "\u0437\u0430\u0442\u043E\u043F\u0438\u0442\u044C, \u0437\u0430\u0432\u0430\u043B\u0438\u0442\u044C", "[\u02C8\u026An.\u028Cn.de\u026At]", "Pagination keeps views from inundating the DOM.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: inundate with.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "inviolable", "\u043D\u0435\u043F\u0440\u0438\u043A\u043E\u0441\u043D\u043E\u0432\u0435\u043D\u043D\u044B\u0439, \u043D\u0435\u0440\u0443\u0448\u0438\u043C\u044B\u0439", "[\u026An\u02C8va\u026A.\u0259.l\u0259.b\u0259l]", "Layer boundaries remain inviolable rules.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "irrefutable", "\u043D\u0435\u043E\u043F\u0440\u043E\u0432\u0435\u0440\u0436\u0438\u043C\u044B\u0439", "[\u02CC\u026Ar.\u026A\u02C8fju\u02D0.t\u0259.b\u0259l]", "Clear benchmarks provide irrefutable evidence.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 undeniable.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "jargon", "\u043F\u0440\u043E\u0444\u0435\u0441\u0441\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u0439 \u0436\u0430\u0440\u0433\u043E\u043D", "[\u02C8d\u0292\u0251\u02D0.\u0261\u0259n]", "Explain jargon plainly during oral defense.", "\u041D\u0435\u0438\u0441\u0447\u0438\u0441\u043B\u044F\u0435\u043C\u043E\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "judicial", "\u0441\u0443\u0434\u0435\u0431\u043D\u044B\u0439; \u0440\u0430\u0441\u0441\u0443\u0434\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[d\u0292u\u02D0\u02C8d\u026A\u0283.\u0259l]", "Keep error policies fair and judicial.", "\u041D\u0435 \u043F\u0443\u0442\u0430\u0442\u044C \u0441 judicious (\u0431\u043B\u0430\u0433\u043E\u0440\u0430\u0437\u0443\u043C\u043D\u044B\u0439).", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "judicious", "\u0431\u043B\u0430\u0433\u043E\u0440\u0430\u0437\u0443\u043C\u043D\u044B\u0439, \u0432\u0437\u0432\u0435\u0448\u0435\u043D\u043D\u044B\u0439", "[d\u0292u\u02D0\u02C8d\u026A\u0283.\u0259s]", "Judicious spacing cuts review time in half.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "laconic", "\u043B\u0430\u043A\u043E\u043D\u0438\u0447\u043D\u044B\u0439, \u0441\u043A\u0443\u043F\u043E\u0439 \u043D\u0430 \u0441\u043B\u043E\u0432\u0430", "[l\u0259\u02C8k\u0252n.\u026Ak]", "Prefer laconic tooltips over dense paragraphs.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 concise.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "laudable", "\u043F\u043E\u0445\u0432\u0430\u043B\u044C\u043D\u044B\u0439", "[\u02C8l\u0254\u02D0.d\u0259.b\u0259l]", "Aiming for full native breadth is laudable.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "lexical", "\u043B\u0435\u043A\u0441\u0438\u0447\u0435\u0441\u043A\u0438\u0439, \u0441\u043B\u043E\u0432\u0430\u0440\u043D\u044B\u0439", "[\u02C8lek.s\u026A.k\u0259l]", "Lexical depth matters as much as raw count.", "\u041E\u0442 \u0441\u0443\u0449. lexicon.", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "magnanimous", "\u0432\u0435\u043B\u0438\u043A\u043E\u0434\u0443\u0448\u043D\u044B\u0439", "[m\xE6\u0261\u02C8n\xE6n.\u026A.m\u0259s]", "Stay magnanimous after a tight duel loss.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "malleable", "\u043F\u043E\u0434\u0430\u0442\u043B\u0438\u0432\u044B\u0439, \u0433\u0438\u0431\u043A\u0438\u0439", "[\u02C8m\xE6l.i.\u0259.b\u0259l]", "Young memory is remarkably malleable.", "\u041F\u0435\u0440\u0435\u043D. \u2014 \u0430\u0434\u0430\u043F\u0442\u0438\u0432\u043D\u044B\u0439.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "mendacious", "\u043B\u0436\u0438\u0432\u044B\u0439", "[men\u02C8de\u026A.\u0283\u0259s]", "Reject mendacious claims lacking test logs.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "mercurial", "\u0438\u0437\u043C\u0435\u043D\u0447\u0438\u0432\u044B\u0439, \u043D\u0435\u043F\u043E\u0441\u0442\u043E\u044F\u043D\u043D\u044B\u0439", "[m\u025C\u02D0\u02C8kj\u028A\u0259.ri.\u0259l]", "Moods stay mercurial during exam week.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "metaphor", "\u043C\u0435\u0442\u0430\u0444\u043E\u0440\u0430", "[\u02C8met.\u0259.f\u0259r]", "A paper card serves as a calm metaphor.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "C1", "millennium", "\u0442\u044B\u0441\u044F\u0447\u0435\u043B\u0435\u0442\u0438\u0435", "[m\u026A\u02C8len.i.\u0259m]", "Kyoto preserves craft traditions over a millennium.", "\u041C\u043D. \u0447. \u2014 millennia.", "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F \u0438 \u043A\u0443\u043B\u044C\u0442\u0443\u0440\u0430"],
  ["en", "word", "C1", "mnemonic", "\u043C\u043D\u0435\u043C\u043E\u043D\u0438\u0447\u0435\u0441\u043A\u0438\u0439; \u043C\u043D\u0435\u043C\u043E\u043D\u0438\u043A\u0430", "[n\u026A\u02C8m\u0252n.\u026Ak]", "A brief mnemonic anchors tricky spellings.", "\u0411\u0443\u043A\u0432\u0430 m \u043D\u0435 \u043F\u0440\u043E\u0438\u0437\u043D\u043E\u0441\u0438\u0442\u0441\u044F!", "\u0423\u0447\u0451\u0431\u0430 \u0438 \u043D\u0430\u0443\u043A\u0430"],
  ["en", "word", "C1", "mollify", "\u0441\u043C\u044F\u0433\u0447\u0430\u0442\u044C, \u0443\u0441\u043F\u043E\u043A\u0430\u0438\u0432\u0430\u0442\u044C", "[\u02C8m\u0252l.\u026A.fa\u026A]", "Clear hints mollify steep difficulty curves.", "\u041A\u043D\u0438\u0436\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "mundane", "\u043E\u0431\u044B\u0434\u0435\u043D\u043D\u044B\u0439, \u043F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u044B\u0439", "[m\u028Cn\u02C8de\u026An]", "Fluent speakers automate mundane phrasing.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 extraordinary.", "\u041F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u0430\u044F \u0436\u0438\u0437\u043D\u044C"],
  ["en", "word", "C1", "myriad", "\u0431\u0435\u0441\u0447\u0438\u0441\u043B\u0435\u043D\u043D\u043E\u0435 \u043C\u043D\u043E\u0436\u0435\u0441\u0442\u0432\u043E", "[\u02C8m\u026Ar.i.\u0259d]", "Open corpora offer myriad real sentences.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0438 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "nascent", "\u0437\u0430\u0440\u043E\u0436\u0434\u0430\u044E\u0449\u0438\u0439\u0441\u044F", "[\u02C8n\xE6s.\u0259nt]", "Nurture a nascent habit with tiny goals.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "nebulous", "\u0442\u0443\u043C\u0430\u043D\u043D\u044B\u0439, \u0440\u0430\u0441\u043F\u043B\u044B\u0432\u0447\u0430\u0442\u044B\u0439", "[\u02C8neb.j\u028A.l\u0259s]", "Replace nebulous feedback with exact hints.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 precise.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "nexus", "\u0441\u0432\u044F\u0437\u044C, \u0443\u0437\u0435\u043B, \u0446\u0435\u043D\u0442\u0440", "[\u02C8nek.s\u0259s]", "API routes form the nexus between client and DB.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "obfuscate", "\u0437\u0430\u043F\u0443\u0442\u044B\u0432\u0430\u0442\u044C, \u0437\u0430\u0442\u0440\u0443\u0434\u043D\u044F\u0442\u044C \u043F\u043E\u043D\u0438\u043C\u0430\u043D\u0438\u0435", "[\u02C8\u0252b.f\u028Cs.ke\u026At]", "Never obfuscate business rules with magic numbers.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u2014 obfuscation.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "oblivious", "\u043D\u0435 \u0437\u0430\u043C\u0435\u0447\u0430\u044E\u0449\u0438\u0439, \u0437\u0430\u0431\u044B\u0432\u0447\u0438\u0432\u044B\u0439", "[\u0259\u02C8bl\u026Av.i.\u0259s]", "Tests catch bugs developers stay oblivious to.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: oblivious to / of.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "obstreperous", "\u0448\u0443\u043C\u043D\u044B\u0439, \u0441\u0442\u0440\u043E\u043F\u0442\u0438\u0432\u044B\u0439", "[\u0259b\u02C8strep.\u0259r.\u0259s]", "Avoid obstreperous popups in calm apps.", "\u041A\u043D\u0438\u0436\u043D\u043E\u0435 \u043F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041E\u0431\u0449\u0435\u043D\u0438\u0435"],
  ["en", "word", "C1", "omnipresent", "\u0432\u0435\u0437\u0434\u0435\u0441\u0443\u0449\u0438\u0439", "[\u02CC\u0252m.n\u026A\u02C8prez.\u0259nt]", "English remains omnipresent in software docs.", "\u0421\u0438\u043D\u043E\u043D\u0438\u043C \u2014 ubiquitous.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "onerous", "\u043E\u0431\u0440\u0435\u043C\u0435\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439, \u0442\u044F\u0436\u0451\u043B\u044B\u0439", "[\u02C8\u0252n.\u0259r.\u0259s]", "Batch imports remove onerous manual typing.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043A\u0430\u0440\u044C\u0435\u0440\u0430"],
  ["en", "word", "C1", "opaque", "\u043D\u0435\u043F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u044B\u0439, \u043D\u0435\u043F\u043E\u043D\u044F\u0442\u043D\u044B\u0439", "[\u0259\u028A\u02C8pe\u026Ak]", "Avoid opaque abstractions without clear docs.", "\u0410\u043D\u0442\u043E\u043D\u0438\u043C \u2014 transparent.", "IT \u0438 \u0438\u043D\u0436\u0435\u043D\u0435\u0440\u0438\u044F"],
  ["en", "word", "C1", "ostensible", "\u043A\u0430\u0436\u0443\u0449\u0438\u0439\u0441\u044F, \u0437\u0430\u044F\u0432\u043B\u0435\u043D\u043D\u044B\u0439", "[\u0252s\u02C8ten.s\u0259.b\u0259l]", "Check real behavior beyond ostensible specs.", "\u041D\u0430\u0440\u0435\u0447\u0438\u0435 \u2014 ostensibly.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "palpable", "\u043E\u0449\u0443\u0442\u0438\u043C\u044B\u0439, \u044F\u0432\u043D\u044B\u0439", "[\u02C8p\xE6l.p\u0259.b\u0259l]", "Growth becomes palpable after two steady weeks.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"],
  ["en", "word", "C1", "panacea", "\u043F\u0430\u043D\u0430\u0446\u0435\u044F, \u0443\u043D\u0438\u0432\u0435\u0440\u0441\u0430\u043B\u044C\u043D\u043E\u0435 \u0441\u0440\u0435\u0434\u0441\u0442\u0432\u043E", "[\u02CCp\xE6n.\u0259\u02C8si\u02D0.\u0259]", "No single mode is a panacea for fluency.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433: panacea for.", "\u041C\u044B\u0448\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0435\u0447\u044C"]
];

// server/dal/englishCatalogData.ts
var ENGLISH_CATALOG_SEED = [
  ...EN_WORDS_A1_A2,
  ...EN_WORDS_A1_EXTRA,
  ...EN_WORDS_A2_EXTRA,
  ...EN_WORDS_B1_B2,
  ...EN_WORDS_B1_EXTRA,
  ...EN_WORDS_B2_EXTRA,
  ...EN_WORDS_C1,
  ...EN_WORDS_C1_EXTRA,
  ...EN_GRAMMAR_ALL
];

// server/dal/database.ts
var dbInstance = null;
var initPromise = null;
function hashPasswordAsync(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString("hex");
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(`${salt}:${derivedKey.toString("hex")}`);
    });
  });
}
function verifyPasswordAsync(password, storedHash) {
  return new Promise((resolve) => {
    const parts = storedHash.split(":");
    if (parts.length !== 2) {
      resolve(false);
      return;
    }
    const [salt, keyHex] = parts;
    const expected = Buffer.from(keyHex, "hex");
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err || expected.length !== derivedKey.length) {
        resolve(false);
        return;
      }
      resolve(crypto.timingSafeEqual(expected, derivedKey));
    });
  });
}
function getDatabase() {
  if (dbInstance) {
    return dbInstance;
  }
  const configuredPath = process.env.DB_PATH?.trim() || "./data/lexiforge.db";
  const resolvedPath = path.resolve(process.cwd(), configuredPath);
  fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
  const db = new DatabaseSync(resolvedPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initializeSchema(db);
  dbInstance = db;
  return db;
}
async function initDatabase() {
  if (initPromise) {
    return initPromise;
  }
  initPromise = (async () => {
    const db = getDatabase();
    await seedInitialDataAsync(db);
    return db;
  })();
  return initPromise;
}
function initializeSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      target_language TEXT NOT NULL DEFAULT 'en',
      native_language TEXT NOT NULL DEFAULT '\u0420\u0443\u0441\u0441\u043A\u0438\u0439',
      bio TEXT NOT NULL DEFAULT '',
      daily_goal INTEGER NOT NULL DEFAULT 60,
      xp INTEGER NOT NULL DEFAULT 0,
      streak_days INTEGER NOT NULL DEFAULT 1,
      is_blocked INTEGER NOT NULL DEFAULT 0,
      email_verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      last_active_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS curated_catalog (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      language TEXT NOT NULL,
      kind TEXT NOT NULL CHECK(kind IN ('word', 'grammar')),
      level TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT '\u041E\u0431\u0449\u0430\u044F \u043B\u0435\u043A\u0441\u0438\u043A\u0430',
      term TEXT NOT NULL,
      translation TEXT NOT NULL,
      transcription TEXT NOT NULL DEFAULT '',
      example_sentence TEXT NOT NULL DEFAULT '',
      grammar_note TEXT NOT NULL DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_catalog_lang_term
      ON curated_catalog(language, term);

    CREATE TABLE IF NOT EXISTS dictionary_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      language TEXT NOT NULL,
      kind TEXT NOT NULL CHECK(kind IN ('word', 'grammar')),
      term TEXT NOT NULL,
      translation TEXT NOT NULL,
      transcription TEXT NOT NULL DEFAULT '',
      example_sentence TEXT NOT NULL DEFAULT '',
      grammar_note TEXT NOT NULL DEFAULT '',
      mastery_level INTEGER NOT NULL DEFAULT 0,
      repetitions INTEGER NOT NULL DEFAULT 0,
      interval_days INTEGER NOT NULL DEFAULT 0,
      ease_factor REAL NOT NULL DEFAULT 2.5,
      next_review_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_dict_user_lang
      ON dictionary_entries(user_id, language);

    CREATE TABLE IF NOT EXISTS exercise_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      language TEXT NOT NULL,
      mode TEXT NOT NULL,
      total_items INTEGER NOT NULL,
      correct_items INTEGER NOT NULL,
      accuracy INTEGER NOT NULL,
      xp_earned INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user_date
      ON exercise_sessions(user_id, created_at);

    CREATE TABLE IF NOT EXISTS ai_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      preset TEXT NOT NULL CHECK(preset IN ('study', 'review')),
      language TEXT NOT NULL,
      sender TEXT NOT NULL CHECK(sender IN ('user', 'assistant')),
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS friendships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      requester_id INTEGER NOT NULL,
      addressee_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'declined')),
      created_at TEXT NOT NULL,
      UNIQUE(requester_id, addressee_id),
      FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (addressee_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS verification_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      code_hash TEXT NOT NULL,
      purpose TEXT NOT NULL CHECK(purpose IN ('verify_email', 'reset_password')),
      expires_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      consumed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_verification_user_purpose
      ON verification_codes(user_id, purpose, created_at);
  `);
  const catalogCols = db.prepare("PRAGMA table_info(curated_catalog)").all();
  if (!catalogCols.some((c) => c.name === "topic")) {
    db.exec(
      "ALTER TABLE curated_catalog ADD COLUMN topic TEXT NOT NULL DEFAULT '\u041E\u0431\u0449\u0430\u044F \u043B\u0435\u043A\u0441\u0438\u043A\u0430';"
    );
  }
  db.exec(
    "CREATE INDEX IF NOT EXISTS idx_catalog_lang_level_topic ON curated_catalog(language, level, topic);"
  );
  const userCols = db.prepare("PRAGMA table_info(users)").all();
  if (!userCols.some((c) => c.name === "email_verified")) {
    db.exec("ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 1;");
  }
}
async function seedInitialDataAsync(db) {
  db.prepare("DELETE FROM curated_catalog WHERE language != 'en'").run();
  const findCatalogStmt = db.prepare(
    "SELECT id FROM curated_catalog WHERE language = ? AND lower(term) = ? LIMIT 1"
  );
  const insertCatalogStmt = db.prepare(`
    INSERT INTO curated_catalog
      (language, kind, level, term, translation, transcription, example_sentence, grammar_note, topic)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateCatalogStmt = db.prepare(`
    UPDATE curated_catalog
    SET kind = ?, level = ?, translation = ?, transcription = ?, example_sentence = ?, grammar_note = ?, topic = ?
    WHERE id = ?
  `);
  db.exec("BEGIN TRANSACTION;");
  try {
    for (const item of ENGLISH_CATALOG_SEED) {
      const found = findCatalogStmt.get(item[0], item[3].trim().toLowerCase());
      if (!found) {
        insertCatalogStmt.run(...item);
      } else {
        updateCatalogStmt.run(item[1], item[2], item[4], item[5], item[6], item[7], item[8], found.id);
      }
    }
    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
  const envAdminPass = process.env.ADMIN_PASSWORD?.trim();
  if (envAdminPass) {
    const existingAdmin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const adminHash = await hashPasswordAsync(envAdminPass);
    if (!existingAdmin) {
      db.prepare(`
        INSERT INTO users (username, email, password_hash, display_name, role, target_language, bio, daily_goal, xp, streak_days, created_at, last_active_at)
        VALUES (?, ?, ?, ?, 'admin', 'en', ?, 80, 420, 7, ?, ?)
      `).run(
        "admin",
        "admin@lexiforge.local",
        adminHash,
        "\u0410\u0434\u043C\u0438\u043D\u0438\u0441\u0442\u0440\u0430\u0442\u043E\u0440 \u043F\u043B\u0430\u0442\u0444\u043E\u0440\u043C\u044B",
        "\u041A\u0443\u0440\u0430\u0442\u043E\u0440 \u0443\u0447\u0435\u0431\u043D\u043E\u0433\u043E \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430, \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430 \u0438 \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0438.",
        nowIso,
        nowIso
      );
    } else {
      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
        adminHash,
        existingAdmin.id
      );
    }
  }
  const now = /* @__PURE__ */ new Date();
  const dMinus = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1e3).toISOString();
  const futureDue = new Date(now.getTime() + 4 * 864e5).toISOString();
  const pastDue = dMinus(1);
  const usersCountRow = db.prepare("SELECT COUNT(*) as cnt FROM users").get();
  const demoPassword = process.env.DEMO_USER_PASSWORD?.trim();
  if ((usersCountRow.cnt === 0 || usersCountRow.cnt === 1) && demoPassword) {
    const demoPassHash = await hashPasswordAsync(demoPassword);
    const insertUser = db.prepare(`
      INSERT OR IGNORE INTO users
        (username, email, password_hash, display_name, role, target_language, bio, daily_goal, xp, streak_days, email_verified, created_at, last_active_at)
      VALUES (?, ?, ?, ?, 'user', ?, ?, ?, ?, ?, 1, ?, ?)
    `);
    insertUser.run(
      "nikita",
      "nikita@student.edu",
      demoPassHash,
      "\u041D\u0438\u043A\u0438\u0442\u0430 \u0421\u043C\u043E\u0442\u0440\u0438\u0446\u043A\u0438\u0439",
      "en",
      "\u0421\u0442\u0443\u0434\u0435\u043D\u0442 4 \u043A\u0443\u0440\u0441\u0430 \u041F\u0418, \u0433\u043E\u0442\u043E\u0432\u043B\u044E \u043B\u0435\u043A\u0441\u0438\u043A\u0443 \u043A \u0442\u0435\u0445\u043D\u0438\u0447\u0435\u0441\u043A\u043E\u043C\u0443 \u0438\u043D\u0442\u0435\u0440\u0432\u044C\u044E \u0438 \u0434\u0438\u043F\u043B\u043E\u043C\u0443.",
      90,
      340,
      6,
      dMinus(14),
      now.toISOString()
    );
    insertUser.run(
      "elena",
      "elena@student.edu",
      demoPassHash,
      "\u0415\u043B\u0435\u043D\u0430 \u0412\u043E\u043B\u043A\u043E\u0432\u0430",
      "de",
      "\u0418\u0437\u0443\u0447\u0430\u044E \u043D\u0435\u043C\u0435\u0446\u043A\u0438\u0439 B1 \u0441\u0430\u043C\u043E\u0441\u0442\u043E\u044F\u0442\u0435\u043B\u044C\u043D\u043E \u0438 \u0433\u043E\u0442\u043E\u0432\u043B\u044E\u0441\u044C \u043A \u0441\u0442\u0430\u0436\u0438\u0440\u043E\u0432\u043A\u0435.",
      60,
      280,
      4,
      dMinus(10),
      dMinus(0)
    );
    insertUser.run(
      "marcus",
      "marcus@student.edu",
      demoPassHash,
      "\u041C\u0430\u043A\u0441\u0438\u043C \u041E\u0440\u043B\u043E\u0432",
      "es",
      "\u041F\u0440\u0430\u043A\u0442\u0438\u043A\u0443\u044E \u0438\u0441\u043F\u0430\u043D\u0441\u043A\u0438\u0439 \u043A\u0430\u0436\u0434\u044B\u0439 \u0432\u0435\u0447\u0435\u0440: \u0432\u0435\u0434\u0443 \u043B\u0438\u0447\u043D\u044B\u0439 \u0441\u043B\u043E\u0432\u0430\u0440\u044C \u0438 \u043F\u0440\u043E\u0445\u043E\u0436\u0443 \u043A\u0432\u0438\u0437\u044B.",
      60,
      195,
      3,
      dMinus(8),
      dMinus(1)
    );
  }
  const insertWord = db.prepare(`
    INSERT INTO dictionary_entries
      (user_id, language, kind, term, translation, transcription, example_sentence, grammar_note, mastery_level, repetitions, interval_days, ease_factor, next_review_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertSession = db.prepare(`
    INSERT INTO exercise_sessions (user_id, language, mode, total_items, correct_items, accuracy, xp_earned, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const countWordsStmt = db.prepare(
    "SELECT COUNT(*) as cnt FROM dictionary_entries WHERE user_id = ?"
  );
  const countSessionsStmt = db.prepare(
    "SELECT COUNT(*) as cnt FROM exercise_sessions WHERE user_id = ?"
  );
  const findUserStmt = db.prepare("SELECT id FROM users WHERE username = ? LIMIT 1");
  const nikitaRow = findUserStmt.get("nikita");
  const elenaRow = findUserStmt.get("elena");
  const marcusRow = findUserStmt.get("marcus");
  if (nikitaRow) {
    if (countWordsStmt.get(nikitaRow.id).cnt === 0) {
      insertWord.run(nikitaRow.id, "en", "word", "resilient", "\u0443\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u044B\u0439, \u0433\u0438\u0431\u043A\u0438\u0439", "[r\u026A\u02C8z\u026Al.i.\u0259nt]", "Distributed services must remain resilient under load.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435; \u043F\u0440\u0435\u0434\u043B\u043E\u0433 to.", 4, 3, 6, 2.5, futureDue, dMinus(7));
      insertWord.run(nikitaRow.id, "en", "word", "inevitable", "\u043D\u0435\u0438\u0437\u0431\u0435\u0436\u043D\u044B\u0439", "[\u026An\u02C8ev.\u026A.t\u0259.b\u0259l]", "Refactoring became inevitable as traffic grew.", "\u041F\u0440\u0438\u043B\u0430\u0433\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435.", 2, 1, 1, 2.5, pastDue, dMinus(5));
      insertWord.run(nikitaRow.id, "en", "word", "prerequisite", "\u043F\u0440\u0435\u0434\u043F\u043E\u0441\u044B\u043B\u043A\u0430, \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0443\u0441\u043B\u043E\u0432\u0438\u0435", "[\u02CCpri\u02D0\u02C8rek.w\u026A.z\u026At]", "Linear algebra is a prerequisite for ML.", "\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435; \u043F\u0440\u0435\u0434\u043B\u043E\u0433 for.", 1, 0, 1, 2.4, pastDue, dMinus(4));
      insertWord.run(nikitaRow.id, "en", "word", "streamline", "\u043E\u043F\u0442\u0438\u043C\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u0442\u044C, \u0443\u043F\u0440\u043E\u0449\u0430\u0442\u044C", "[\u02C8stri\u02D0m.la\u026An]", "Docker helps streamline deployments.", "\u041F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", 3, 2, 6, 2.6, futureDue, dMinus(3));
      insertWord.run(nikitaRow.id, "en", "word", "accomplish", "\u0432\u044B\u043F\u043E\u043B\u043D\u044F\u0442\u044C, \u0434\u043E\u0441\u0442\u0438\u0433\u0430\u0442\u044C", "[\u0259\u02C8k\u028Cm.pl\u026A\u0283]", "We accomplished the milestone ahead of schedule.", "\u0413\u043B\u0430\u0433\u043E\u043B; \u0441\u0438\u043D\u043E\u043D\u0438\u043C \u2014 achieve.", 2, 1, 1, 2.5, pastDue, dMinus(2));
      insertWord.run(nikitaRow.id, "en", "word", "maintain", "\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0442\u044C, \u0441\u043E\u043F\u0440\u043E\u0432\u043E\u0436\u0434\u0430\u0442\u044C", "[me\u026An\u02C8te\u026An]", "Clean architecture is easier to maintain.", "\u041F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", 3, 2, 6, 2.5, futureDue, dMinus(2));
      insertWord.run(nikitaRow.id, "en", "grammar", "Present Perfect vs Past Simple", "\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u0441 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u043E\u043C \u0441\u0435\u0439\u0447\u0430\u0441 vs \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D\u043D\u043E\u0435 \u0432 \u043F\u0440\u043E\u0448\u043B\u043E\u043C", "have/has + V3", "I have deployed the service yesterday (\u043E\u0448\u0438\u0431\u043A\u0430) / I deployed it yesterday.", "\u041D\u0435 \u0441\u0442\u0430\u0432\u044C\u0442\u0435 Present Perfect \u0441 \u0442\u043E\u0447\u043D\u044B\u043C \u0432\u0440\u0435\u043C\u0435\u043D\u0435\u043C \u0432 \u043F\u0440\u043E\u0448\u043B\u043E\u043C.", 2, 1, 1, 2.5, pastDue, dMinus(3));
      insertWord.run(nikitaRow.id, "en", "grammar", "If we had more time we would test everything", "\u0415\u0441\u043B\u0438 \u0431\u044B \u0443 \u043D\u0430\u0441 \u0431\u044B\u043B\u043E \u0431\u043E\u043B\u044C\u0448\u0435 \u0432\u0440\u0435\u043C\u0435\u043D\u0438, \u043C\u044B \u0431\u044B \u043F\u0440\u043E\u0442\u0435\u0441\u0442\u0438\u0440\u043E\u0432\u0430\u043B\u0438 \u0432\u0441\u0451", "Second Conditional", "If we had more time, we would test everything.", "If + Past Simple, would + V1", 1, 0, 1, 2.5, pastDue, dMinus(2));
    }
    if (countSessionsStmt.get(nikitaRow.id).cnt === 0) {
      insertSession.run(nikitaRow.id, "en", "quiz", 5, 4, 80, 61, dMinus(4));
      insertSession.run(nikitaRow.id, "en", "flashcards", 6, 5, 83, 65, dMinus(3));
      insertSession.run(nikitaRow.id, "en", "typing", 5, 5, 100, 125, dMinus(1));
      insertSession.run(nikitaRow.id, "en", "grammar", 4, 4, 100, 89, dMinus(0));
    }
  }
  if (elenaRow) {
    if (countWordsStmt.get(elenaRow.id).cnt === 0) {
      insertWord.run(elenaRow.id, "de", "word", "die Zuverl\xE4ssigkeit", "\u043D\u0430\u0434\u0451\u0436\u043D\u043E\u0441\u0442\u044C", "[\u02C8tsu\u02D0f\u025B\u0250\u032Fl\u025Bs\u026A\xE7ka\u026A\u032Ft]", "Die Zuverl\xE4ssigkeit der Software ist wichtig.", "\u0416\u0435\u043D\u0441\u043A\u0438\u0439 \u0440\u043E\u0434 (die); \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u043E \u0432\u0440\u0443\u0447\u043D\u0443\u044E.", 3, 2, 6, 2.5, futureDue, dMinus(6));
      insertWord.run(elenaRow.id, "de", "word", "erm\xF6glichen", "\u0434\u0435\u043B\u0430\u0442\u044C \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u044B\u043C", "[\u025B\u0250\u032F\u02C8m\xF8\u02D0kl\u026A\xE7n\u0329]", "Docker erm\xF6glicht portables Ausf\xFChren.", "\u0422\u0440\u0435\u0431\u0443\u0435\u0442 Akkusativ.", 2, 1, 1, 2.5, pastDue, dMinus(5));
      insertWord.run(elenaRow.id, "de", "word", "der Fortschritt", "\u043F\u0440\u043E\u0433\u0440\u0435\u0441\u0441, \u0434\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u0435", "[\u02C8f\u0254\u0281t\u0283\u0281\u026At]", "Wir machen jeden Tag Fortschritte.", "\u041C\u0443\u0436\u0441\u043A\u043E\u0439 \u0440\u043E\u0434 (der).", 3, 2, 6, 2.6, futureDue, dMinus(4));
      insertWord.run(elenaRow.id, "de", "word", "unabh\xE4ngig", "\u043D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u044B\u0439", "[\u02C8\u028An\u0294ap\u02CCh\u025B\u014B\u026A\xE7]", "Die Module arbeiten unabh\xE4ngig voneinander.", "\u041F\u0440\u0435\u0434\u043B\u043E\u0433 von + Dativ.", 1, 0, 1, 2.4, pastDue, dMinus(3));
      insertWord.run(elenaRow.id, "de", "word", "\xFCbertragen", "\u043F\u0435\u0440\u0435\u0434\u0430\u0432\u0430\u0442\u044C, \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u0442\u044C", "[y\u02D0b\u0250\u02C8t\u0281a\u02D0\u0261n\u0329]", "Daten werden verschl\xFCsselt \xFCbertragen.", "\u0421\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B.", 2, 1, 1, 2.5, pastDue, dMinus(2));
      insertWord.run(elenaRow.id, "de", "grammar", "Nebensatz mit weil", "\u041F\u0440\u0438\u0434\u0430\u0442\u043E\u0447\u043D\u043E\u0435 \u043F\u0440\u0438\u0447\u0438\u043D\u044B (\u0433\u043B\u0430\u0433\u043E\u043B \u0432 \u043A\u043E\u043D\u0446\u0435)", "..., weil + Subjekt + ... + Verb", "Ich lerne t\xE4glich, weil \xDCbung den Meister macht.", "\u041F\u043E\u0441\u043B\u0435 weil \u0441\u043F\u0440\u044F\u0433\u0430\u0435\u043C\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B \u0443\u0445\u043E\u0434\u0438\u0442 \u0432 \u043A\u043E\u043D\u0435\u0446.", 2, 1, 1, 2.5, pastDue, dMinus(1));
    }
    if (countSessionsStmt.get(elenaRow.id).cnt === 0) {
      insertSession.run(elenaRow.id, "de", "flashcards", 5, 4, 80, 62, dMinus(5));
      insertSession.run(elenaRow.id, "de", "quiz", 6, 5, 83, 88, dMinus(2));
      insertSession.run(elenaRow.id, "de", "grammar", 4, 4, 100, 96, dMinus(0));
    }
  }
  if (marcusRow) {
    if (countWordsStmt.get(marcusRow.id).cnt === 0) {
      insertWord.run(marcusRow.id, "es", "word", "desarrollar", "\u0440\u0430\u0437\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u0442\u044C, \u0440\u0430\u0437\u0432\u0438\u0432\u0430\u0442\u044C", "[desa\u02C8ro\u028Ea\u027E]", "Vamos a desarrollar un proyecto en equipo.", "\u0413\u043B\u0430\u0433\u043E\u043B I \u0441\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u044F (-ar).", 3, 2, 6, 2.5, futureDue, dMinus(6));
      insertWord.run(marcusRow.id, "es", "word", "imprescindible", "\u043D\u0435\u0437\u0430\u043C\u0435\u043D\u0438\u043C\u044B\u0439, \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439", "[imp\u027Ees\u03B8in\u02C8dible]", "La pr\xE1ctica diaria es imprescindible.", "\u041D\u0435 \u0438\u0437\u043C\u0435\u043D\u044F\u0435\u0442\u0441\u044F \u043F\u043E \u0440\u043E\u0434\u0430\u043C.", 2, 1, 1, 2.5, pastDue, dMinus(5));
      insertWord.run(marcusRow.id, "es", "word", "el aprendizaje", "\u043E\u0431\u0443\u0447\u0435\u043D\u0438\u0435, \u0443\u0441\u0432\u043E\u0435\u043D\u0438\u0435", "[ap\u027Eendi\u02C8\u03B8axe]", "El aprendizaje espaciado funciona bien.", "\u041C\u0443\u0436\u0441\u043A\u043E\u0439 \u0440\u043E\u0434 (el).", 2, 1, 1, 2.5, pastDue, dMinus(4));
      insertWord.run(marcusRow.id, "es", "word", "la constancia", "\u043F\u043E\u0441\u0442\u043E\u044F\u043D\u0441\u0442\u0432\u043E, \u0443\u043F\u043E\u0440\u0441\u0442\u0432\u043E", "[la kons\u02C8tan\u03B8ja]", "La constancia ayuda a mejorar r\xE1pido.", "\u0416\u0435\u043D\u0441\u043A\u0438\u0439 \u0440\u043E\u0434 (la).", 1, 0, 1, 2.4, pastDue, dMinus(3));
      insertWord.run(marcusRow.id, "es", "word", "repasar", "\u043F\u043E\u0432\u0442\u043E\u0440\u044F\u0442\u044C (\u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B)", "[repa\u02C8sa\u027E]", "Prefiero repasar tarjetas por la ma\xF1ana.", "\u041F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u044B\u0439 \u0433\u043B\u0430\u0433\u043E\u043B (-ar).", 3, 2, 6, 2.6, futureDue, dMinus(2));
      insertWord.run(marcusRow.id, "es", "grammar", "Por vs Para", "\u041F\u0440\u0438\u0447\u0438\u043D\u0430/\u0441\u043F\u043E\u0441\u043E\u0431 vs \u0446\u0435\u043B\u044C/\u0430\u0434\u0440\u0435\u0441\u0430\u0442", "por / para", "Estudio espa\xF1ol para viajar; gracias por tu ayuda.", "Para \u2014 \u0446\u0435\u043B\u044C \u0438 \u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435; por \u2014 \u043F\u0440\u0438\u0447\u0438\u043D\u0430 \u0438 \u043E\u0431\u043C\u0435\u043D.", 1, 0, 1, 2.5, pastDue, dMinus(1));
    }
    if (countSessionsStmt.get(marcusRow.id).cnt === 0) {
      insertSession.run(marcusRow.id, "es", "quiz", 5, 4, 80, 68, dMinus(3));
      insertSession.run(marcusRow.id, "es", "flashcards", 6, 5, 83, 74, dMinus(1));
    }
  }
  if (nikitaRow && elenaRow) {
    db.prepare(`
      INSERT OR IGNORE INTO friendships (requester_id, addressee_id, status, created_at)
      VALUES (?, ?, 'accepted', ?)
    `).run(nikitaRow.id, elenaRow.id, dMinus(5));
  }
  if (nikitaRow && marcusRow) {
    db.prepare(`
      INSERT OR IGNORE INTO friendships (requester_id, addressee_id, status, created_at)
      VALUES (?, ?, 'pending', ?)
    `).run(marcusRow.id, nikitaRow.id, dMinus(1));
  }
}

// server/routes/apiRouter.ts
import express from "express";

// src/shared/gamification.ts
var SUPPORTED_LANGUAGES = [
  {
    code: "en",
    nameRu: "\u0410\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u0438\u0439",
    nativeName: "English",
    speechLocale: "en-US",
    description: "\u0413\u043E\u0442\u043E\u0432\u044B\u0439 \u0441\u043B\u043E\u0432\u0430\u0440\u044C \u043D\u0430 1 600 \u043A\u0430\u0440\u0442\u043E\u0447\u0435\u043A (1 500 \u0441\u043B\u043E\u0432 \u0438 100 \u043F\u0440\u0430\u0432\u0438\u043B \u043E\u0442 A1 \u0434\u043E C1), \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0441\u0432\u043E\u0438\u0445 \u0441\u043F\u0438\u0441\u043A\u043E\u0432 \u0438 \u043F\u043E\u043C\u043E\u0449\u044C \u0418\u0418.",
    hasCuratedCatalog: true
  },
  {
    code: "de",
    nameRu: "\u041D\u0435\u043C\u0435\u0446\u043A\u0438\u0439",
    nativeName: "Deutsch",
    speechLocale: "de-DE",
    description: "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0439\u0442\u0435 \u0441\u0432\u043E\u0438 \u0441\u043B\u043E\u0432\u0430 \u0432\u0440\u0443\u0447\u043D\u0443\u044E, \u0447\u0435\u0440\u0435\u0437 \u0418\u0418 \u0438\u043B\u0438 \u0438\u0437 \u0444\u0430\u0439\u043B\u0430.",
    hasCuratedCatalog: false
  },
  {
    code: "es",
    nameRu: "\u0418\u0441\u043F\u0430\u043D\u0441\u043A\u0438\u0439",
    nativeName: "Espa\xF1ol",
    speechLocale: "es-ES",
    description: "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0439\u0442\u0435 \u0441\u0432\u043E\u0438 \u0441\u043B\u043E\u0432\u0430 \u0432\u0440\u0443\u0447\u043D\u0443\u044E, \u0447\u0435\u0440\u0435\u0437 \u0418\u0418 \u0438\u043B\u0438 \u0438\u0437 \u0444\u0430\u0439\u043B\u0430.",
    hasCuratedCatalog: false
  },
  {
    code: "fr",
    nameRu: "\u0424\u0440\u0430\u043D\u0446\u0443\u0437\u0441\u043A\u0438\u0439",
    nativeName: "Fran\xE7ais",
    speechLocale: "fr-FR",
    description: "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0439\u0442\u0435 \u0441\u0432\u043E\u0438 \u0441\u043B\u043E\u0432\u0430 \u0432\u0440\u0443\u0447\u043D\u0443\u044E, \u0447\u0435\u0440\u0435\u0437 \u0418\u0418 \u0438\u043B\u0438 \u0438\u0437 \u0444\u0430\u0439\u043B\u0430.",
    hasCuratedCatalog: false
  },
  {
    code: "ja",
    nameRu: "\u042F\u043F\u043E\u043D\u0441\u043A\u0438\u0439",
    nativeName: "\u65E5\u672C\u8A9E",
    speechLocale: "ja-JP",
    description: "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0439\u0442\u0435 \u0441\u0432\u043E\u0438 \u0441\u043B\u043E\u0432\u0430 \u0438 \u0444\u0440\u0430\u0437\u044B \u0432\u0440\u0443\u0447\u043D\u0443\u044E, \u0447\u0435\u0440\u0435\u0437 \u0418\u0418 \u0438\u043B\u0438 \u0438\u0437 \u0444\u0430\u0439\u043B\u0430.",
    hasCuratedCatalog: false
  }
];
function calculateSm2Review(prev, quality, now = /* @__PURE__ */ new Date()) {
  const clampedQuality = Math.max(0, Math.min(5, Math.round(quality)));
  let repetitions = prev.repetitions;
  let intervalDays = prev.intervalDays;
  let easeFactor = prev.easeFactor || 2.5;
  if (clampedQuality >= 3) {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  } else {
    repetitions = 0;
    intervalDays = 1;
  }
  easeFactor = easeFactor + (0.1 - (5 - clampedQuality) * (0.08 + (5 - clampedQuality) * 0.02));
  if (easeFactor < 1.3) {
    easeFactor = 1.3;
  }
  easeFactor = Math.round(easeFactor * 100) / 100;
  let masteryLevel = 0;
  if (repetitions >= 4 && intervalDays >= 14) {
    masteryLevel = 5;
  } else if (repetitions >= 3) {
    masteryLevel = 4;
  } else if (repetitions === 2) {
    masteryLevel = 3;
  } else if (repetitions === 1) {
    masteryLevel = 2;
  } else if (clampedQuality >= 3) {
    masteryLevel = 1;
  }
  const nextDate = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1e3);
  return {
    repetitions,
    intervalDays,
    easeFactor,
    masteryLevel,
    nextReviewAt: nextDate.toISOString()
  };
}
function calculateExerciseReward(correctCount, totalCount, maxCombo, mode) {
  const safeTotal = Math.max(1, totalCount);
  const safeCorrect = Math.max(0, Math.min(safeTotal, correctCount));
  const accuracy = Math.round(safeCorrect / safeTotal * 100);
  const modeMultiplier = {
    flashcards: 10,
    quiz: 14,
    match: 16,
    typing: 18,
    cloze: 19,
    grammar: 20
  };
  const baseXp = safeCorrect * modeMultiplier[mode];
  const comboBonusXp = Math.max(0, maxCombo - 1) * 5 + (accuracy === 100 ? 15 : 0);
  return {
    accuracy,
    baseXp,
    comboBonusXp,
    totalXp: baseXp + comboBonusXp
  };
}
function containsJapanese(text) {
  return /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(text);
}
function normalizeAnswer(value) {
  const stripped = value.trim().toLowerCase().replace(/[.,!?;:"'«»()[\]{}。、！？「」『』・（）]/g, "");
  if (containsJapanese(stripped)) {
    return stripped.replace(/\s+/g, "");
  }
  return stripped.replace(/\s+/g, " ");
}
function extractAnswerVariants(expected) {
  const rawList = [expected, ...expected.split(/[,;/]/)];
  const unique = /* @__PURE__ */ new Set();
  for (const item of rawList) {
    const norm = normalizeAnswer(item);
    if (norm) unique.add(norm);
  }
  return Array.from(unique);
}
function isAnswerCorrect(userInput, expected) {
  const normalizedInput = normalizeAnswer(userInput);
  if (!normalizedInput) return false;
  return extractAnswerVariants(expected).includes(normalizedInput);
}
function getLanguageMeta(code) {
  return SUPPORTED_LANGUAGES.find((lang) => lang.code === code) ?? SUPPORTED_LANGUAGES[0];
}

// server/services/authService.ts
import crypto3 from "node:crypto";

// server/dal/dictionaryRepository.ts
function mapEntry(row) {
  return {
    id: row.id,
    userId: row.user_id,
    language: row.language,
    kind: row.kind,
    term: row.term,
    translation: row.translation,
    transcription: row.transcription,
    exampleSentence: row.example_sentence,
    grammarNote: row.grammar_note,
    masteryLevel: row.mastery_level,
    repetitions: row.repetitions,
    intervalDays: row.interval_days,
    easeFactor: row.ease_factor,
    nextReviewAt: row.next_review_at,
    createdAt: row.created_at
  };
}
function mapCatalog(row) {
  return {
    id: row.id,
    language: row.language,
    kind: row.kind,
    level: row.level,
    topic: row.topic || "\u041E\u0431\u0449\u0430\u044F \u043B\u0435\u043A\u0441\u0438\u043A\u0430",
    term: row.term,
    translation: row.translation,
    transcription: row.transcription,
    exampleSentence: row.example_sentence,
    grammarNote: row.grammar_note
  };
}
var LEVEL_SORT_SQL = `
  CASE level
    WHEN 'A1' THEN 1
    WHEN 'A2' THEN 2
    WHEN 'B1' THEN 3
    WHEN 'B2' THEN 4
    WHEN 'C1' THEN 5
    ELSE 9
  END
`;
var dictionaryRepository = {
  async listByUser(userId, language, kind) {
    const db = getDatabase();
    let sql = "SELECT * FROM dictionary_entries WHERE user_id = ?";
    const params = [userId];
    if (language) {
      sql += " AND language = ?";
      params.push(language);
    }
    if (kind) {
      sql += " AND kind = ?";
      params.push(kind);
    }
    sql += " ORDER BY created_at DESC, id DESC";
    const rows = db.prepare(sql).all(...params);
    return rows.map(mapEntry);
  },
  async findByIdForUser(entryId, userId) {
    const db = getDatabase();
    const row = db.prepare("SELECT * FROM dictionary_entries WHERE id = ? AND user_id = ?").get(entryId, userId);
    return row ? mapEntry(row) : null;
  },
  async existsForUser(userId, language, term, excludeEntryId) {
    const db = getDatabase();
    const row = excludeEntryId ? db.prepare(
      "SELECT id FROM dictionary_entries WHERE user_id = ? AND language = ? AND lower(term) = ? AND id != ? LIMIT 1"
    ).get(userId, language, term.trim().toLowerCase(), excludeEntryId) : db.prepare(
      "SELECT id FROM dictionary_entries WHERE user_id = ? AND language = ? AND lower(term) = ? LIMIT 1"
    ).get(userId, language, term.trim().toLowerCase());
    return Boolean(row);
  },
  async createEntry(params) {
    const db = getDatabase();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const info = db.prepare(`
        INSERT INTO dictionary_entries
          (user_id, language, kind, term, translation, transcription, example_sentence, grammar_note, mastery_level, repetitions, interval_days, ease_factor, next_review_at, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 2.5, ?, ?)
      `).run(
      params.userId,
      params.language,
      params.kind,
      params.term.trim(),
      params.translation.trim(),
      (params.transcription ?? "").trim(),
      (params.exampleSentence ?? "").trim(),
      (params.grammarNote ?? "").trim(),
      now,
      now
    );
    const created = await this.findByIdForUser(Number(info.lastInsertRowid), params.userId);
    if (!created) {
      throw new Error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u044F \u0437\u0430\u043F\u0438\u0441\u0438 \u0441\u043B\u043E\u0432\u0430\u0440\u044F");
    }
    return created;
  },
  async updateEntry(entryId, userId, updates) {
    const db = getDatabase();
    const current = await this.findByIdForUser(entryId, userId);
    if (!current) return null;
    db.prepare(`
      UPDATE dictionary_entries
      SET kind = ?,
          term = ?,
          translation = ?,
          transcription = ?,
          example_sentence = ?,
          grammar_note = ?
      WHERE id = ? AND user_id = ?
    `).run(
      updates.kind ?? current.kind,
      updates.term !== void 0 ? updates.term.trim() : current.term,
      updates.translation !== void 0 ? updates.translation.trim() : current.translation,
      updates.transcription !== void 0 ? updates.transcription.trim() : current.transcription,
      updates.exampleSentence !== void 0 ? updates.exampleSentence.trim() : current.exampleSentence,
      updates.grammarNote !== void 0 ? updates.grammarNote.trim() : current.grammarNote,
      entryId,
      userId
    );
    return this.findByIdForUser(entryId, userId);
  },
  async updateSm2State(entryId, userId, state) {
    const db = getDatabase();
    db.prepare(`
      UPDATE dictionary_entries
      SET repetitions = ?,
          interval_days = ?,
          ease_factor = ?,
          mastery_level = ?,
          next_review_at = ?
      WHERE id = ? AND user_id = ?
    `).run(
      state.repetitions,
      state.intervalDays,
      state.easeFactor,
      state.masteryLevel,
      state.nextReviewAt,
      entryId,
      userId
    );
    return this.findByIdForUser(entryId, userId);
  },
  async deleteEntry(entryId, userId) {
    const db = getDatabase();
    const res = db.prepare("DELETE FROM dictionary_entries WHERE id = ? AND user_id = ?").run(entryId, userId);
    return Number(res.changes) > 0;
  },
  async listCatalog(language) {
    const db = getDatabase();
    const rows = language ? db.prepare(
      `SELECT * FROM curated_catalog WHERE language = ? ORDER BY ${LEVEL_SORT_SQL}, kind DESC, topic ASC, id ASC`
    ).all(language) : db.prepare(
      `SELECT * FROM curated_catalog ORDER BY language ASC, ${LEVEL_SORT_SQL}, kind DESC, id ASC`
    ).all();
    return rows.map(mapCatalog);
  },
  async listCatalogFiltered(filter) {
    const db = getDatabase();
    let sql = "SELECT * FROM curated_catalog WHERE language = ?";
    const params = [filter.language];
    if (filter.kind) {
      sql += " AND kind = ?";
      params.push(filter.kind);
    }
    if (filter.level) {
      sql += " AND level = ?";
      params.push(filter.level);
    }
    if (filter.topic) {
      sql += " AND topic = ?";
      params.push(filter.topic);
    }
    sql += ` ORDER BY ${LEVEL_SORT_SQL}, kind DESC, id ASC`;
    const rows = db.prepare(sql).all(...params);
    return rows.map(mapCatalog);
  },
  async listCatalogTopics(language) {
    const db = getDatabase();
    const rows = language ? db.prepare("SELECT DISTINCT topic FROM curated_catalog WHERE language = ? ORDER BY topic ASC").all(language) : db.prepare("SELECT DISTINCT topic FROM curated_catalog ORDER BY topic ASC").all();
    return rows.map((r) => r.topic || "\u041E\u0431\u0449\u0430\u044F \u043B\u0435\u043A\u0441\u0438\u043A\u0430");
  },
  async listCatalogPaged(filter) {
    const db = getDatabase();
    const conditions = [];
    const params = [];
    if (filter.language) {
      conditions.push("language = ?");
      params.push(filter.language);
    }
    if (filter.kind) {
      conditions.push("kind = ?");
      params.push(filter.kind);
    }
    if (filter.level) {
      conditions.push("level = ?");
      params.push(filter.level);
    }
    if (filter.topic) {
      conditions.push("topic = ?");
      params.push(filter.topic);
    }
    if (filter.search) {
      const pattern = `%${filter.search.trim().toLowerCase()}%`;
      conditions.push(
        "(lower(term) LIKE ? OR lower(translation) LIKE ? OR lower(topic) LIKE ?)"
      );
      params.push(pattern, pattern, pattern);
    }
    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const countRow = db.prepare(`SELECT COUNT(*) as cnt FROM curated_catalog ${whereSql}`).get(...params);
    const offset = (filter.page - 1) * filter.pageSize;
    const rows = db.prepare(
      `SELECT * FROM curated_catalog ${whereSql} ORDER BY ${LEVEL_SORT_SQL}, kind DESC, topic ASC, id ASC LIMIT ? OFFSET ?`
    ).all(...params, filter.pageSize, offset);
    return {
      items: rows.map(mapCatalog),
      total: Number(countRow.cnt)
    };
  },
  async findCatalogItemById(catalogId) {
    const db = getDatabase();
    const row = db.prepare("SELECT * FROM curated_catalog WHERE id = ?").get(catalogId);
    return row ? mapCatalog(row) : null;
  },
  async existsCatalogItem(language, term, excludeId) {
    const db = getDatabase();
    const row = excludeId ? db.prepare(
      "SELECT id FROM curated_catalog WHERE language = ? AND lower(term) = ? AND id != ? LIMIT 1"
    ).get(language, term.trim().toLowerCase(), excludeId) : db.prepare("SELECT id FROM curated_catalog WHERE language = ? AND lower(term) = ? LIMIT 1").get(language, term.trim().toLowerCase());
    return Boolean(row);
  },
  async createCatalogItem(params) {
    const db = getDatabase();
    const info = db.prepare(`
        INSERT INTO curated_catalog
          (language, kind, level, topic, term, translation, transcription, example_sentence, grammar_note)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
      params.language,
      params.kind,
      params.level,
      (params.topic ?? "\u041E\u0431\u0449\u0430\u044F \u043B\u0435\u043A\u0441\u0438\u043A\u0430").trim() || "\u041E\u0431\u0449\u0430\u044F \u043B\u0435\u043A\u0441\u0438\u043A\u0430",
      params.term.trim(),
      params.translation.trim(),
      (params.transcription ?? "").trim(),
      (params.exampleSentence ?? "").trim(),
      (params.grammarNote ?? "").trim()
    );
    const created = await this.findCatalogItemById(Number(info.lastInsertRowid));
    if (!created) {
      throw new Error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u044F \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430");
    }
    return created;
  },
  async updateCatalogItem(catalogId, updates) {
    const db = getDatabase();
    const current = await this.findCatalogItemById(catalogId);
    if (!current) return null;
    db.prepare(`
      UPDATE curated_catalog
      SET language = ?,
          kind = ?,
          level = ?,
          topic = ?,
          term = ?,
          translation = ?,
          transcription = ?,
          example_sentence = ?,
          grammar_note = ?
      WHERE id = ?
    `).run(
      updates.language ?? current.language,
      updates.kind ?? current.kind,
      updates.level ?? current.level,
      updates.topic !== void 0 ? updates.topic.trim() || "\u041E\u0431\u0449\u0430\u044F \u043B\u0435\u043A\u0441\u0438\u043A\u0430" : current.topic,
      updates.term !== void 0 ? updates.term.trim() : current.term,
      updates.translation !== void 0 ? updates.translation.trim() : current.translation,
      updates.transcription !== void 0 ? updates.transcription.trim() : current.transcription,
      updates.exampleSentence !== void 0 ? updates.exampleSentence.trim() : current.exampleSentence,
      updates.grammarNote !== void 0 ? updates.grammarNote.trim() : current.grammarNote,
      catalogId
    );
    return this.findCatalogItemById(catalogId);
  },
  async deleteCatalogItem(catalogId) {
    const db = getDatabase();
    const res = db.prepare("DELETE FROM curated_catalog WHERE id = ?").run(catalogId);
    return Number(res.changes) > 0;
  },
  async insertEntriesBatch(userId, items) {
    const db = getDatabase();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const existsStmt = db.prepare(
      "SELECT 1 FROM dictionary_entries WHERE user_id = ? AND language = ? AND lower(term) = ? LIMIT 1"
    );
    const insertStmt = db.prepare(`
      INSERT INTO dictionary_entries
        (user_id, language, kind, term, translation, transcription, example_sentence, grammar_note, mastery_level, repetitions, interval_days, ease_factor, next_review_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 2.5, ?, ?)
    `);
    let addedCount = 0;
    let skippedCount = 0;
    db.exec("BEGIN TRANSACTION;");
    try {
      for (const item of items) {
        const cleanTerm = item.term.trim();
        const exists = existsStmt.get(userId, item.language, cleanTerm.toLowerCase());
        if (exists) {
          skippedCount += 1;
          continue;
        }
        insertStmt.run(
          userId,
          item.language,
          item.kind,
          cleanTerm,
          item.translation.trim(),
          (item.transcription ?? "").trim(),
          (item.exampleSentence ?? "").trim(),
          (item.grammarNote ?? "").trim(),
          now,
          now
        );
        addedCount += 1;
      }
      db.exec("COMMIT;");
    } catch (err) {
      db.exec("ROLLBACK;");
      throw err;
    }
    return { addedCount, skippedCount };
  },
  async insertCatalogBatch(items) {
    const db = getDatabase();
    const existsStmt = db.prepare(
      "SELECT 1 FROM curated_catalog WHERE language = ? AND lower(term) = ? LIMIT 1"
    );
    const insertStmt = db.prepare(`
      INSERT INTO curated_catalog
        (language, kind, level, topic, term, translation, transcription, example_sentence, grammar_note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    let addedCount = 0;
    let skippedCount = 0;
    db.exec("BEGIN TRANSACTION;");
    try {
      for (const item of items) {
        const cleanTerm = item.term.trim();
        const exists = existsStmt.get(item.language, cleanTerm.toLowerCase());
        if (exists) {
          skippedCount += 1;
          continue;
        }
        insertStmt.run(
          item.language,
          item.kind,
          item.level,
          item.topic.trim() || "\u0418\u043C\u043F\u043E\u0440\u0442",
          cleanTerm,
          item.translation.trim(),
          (item.transcription ?? "").trim(),
          (item.exampleSentence ?? "").trim(),
          (item.grammarNote ?? "").trim()
        );
        addedCount += 1;
      }
      db.exec("COMMIT;");
    } catch (err) {
      db.exec("ROLLBACK;");
      throw err;
    }
    return { addedCount, skippedCount };
  }
};

// server/dal/userRepository.ts
function mapUserRow(row) {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    passwordHash: row.password_hash,
    displayName: row.display_name,
    role: row.role,
    targetLanguage: row.target_language,
    nativeLanguage: row.native_language,
    bio: row.bio,
    dailyGoal: row.daily_goal,
    xp: row.xp,
    streakDays: row.streak_days,
    isBlocked: Boolean(row.is_blocked),
    emailVerified: Boolean(row.email_verified ?? 1),
    createdAt: row.created_at,
    lastActiveAt: row.last_active_at
  };
}
function toPublicUser(record) {
  const { passwordHash: _ignored, ...pub } = record;
  return pub;
}
var userRepository = {
  async findById(id) {
    const db = getDatabase();
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    return row ? mapUserRow(row) : null;
  },
  async findByLogin(login) {
    const db = getDatabase();
    const normalized = login.trim().toLowerCase();
    const row = db.prepare("SELECT * FROM users WHERE lower(email) = ? OR lower(username) = ? LIMIT 1").get(normalized, normalized);
    return row ? mapUserRow(row) : null;
  },
  async hasAnyAdmin() {
    const db = getDatabase();
    const row = db.prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin'").get();
    return row.cnt > 0;
  },
  async createUser(params) {
    const db = getDatabase();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const info = db.prepare(`
        INSERT INTO users (username, email, password_hash, display_name, role, target_language, created_at, last_active_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
      params.username.trim().toLowerCase(),
      params.email.trim().toLowerCase(),
      params.passwordHash,
      params.displayName.trim(),
      params.role,
      params.targetLanguage,
      now,
      now
    );
    const created = await this.findById(Number(info.lastInsertRowid));
    if (!created) {
      throw new Error("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0437\u0434\u0430\u0442\u044C \u0437\u0430\u043F\u0438\u0441\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F");
    }
    return toPublicUser(created);
  },
  async updateProfile(userId, updates) {
    const db = getDatabase();
    const current = await this.findById(userId);
    if (!current) return null;
    db.prepare(`
      UPDATE users
      SET display_name = ?,
          target_language = ?,
          native_language = ?,
          bio = ?,
          daily_goal = ?,
          last_active_at = ?
      WHERE id = ?
    `).run(
      updates.displayName !== void 0 ? updates.displayName.trim() : current.displayName,
      updates.targetLanguage ?? current.targetLanguage,
      updates.nativeLanguage !== void 0 ? updates.nativeLanguage.trim() : current.nativeLanguage,
      updates.bio !== void 0 ? updates.bio.trim() : current.bio,
      updates.dailyGoal !== void 0 ? updates.dailyGoal : current.dailyGoal,
      (/* @__PURE__ */ new Date()).toISOString(),
      userId
    );
    const updated = await this.findById(userId);
    return updated ? toPublicUser(updated) : null;
  },
  async addXpAndTouchStreak(userId, deltaXp) {
    const db = getDatabase();
    const user = await this.findById(userId);
    if (!user) return;
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const lastDay = user.lastActiveAt.slice(0, 10);
    let nextStreak = user.streakDays;
    if (lastDay !== today) {
      const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      nextStreak = lastDay === yesterday ? user.streakDays + 1 : 1;
    }
    db.prepare(`
      UPDATE users
      SET xp = xp + ?,
          streak_days = ?,
          last_active_at = ?
      WHERE id = ?
    `).run(Math.max(0, Math.round(deltaXp)), nextStreak, (/* @__PURE__ */ new Date()).toISOString(), userId);
  },
  async searchLearners(query, excludeUserId) {
    const db = getDatabase();
    const pattern = `%${query.trim().toLowerCase()}%`;
    const rows = db.prepare(`
        SELECT * FROM users
        WHERE id != ? AND is_blocked = 0
          AND (lower(username) LIKE ? OR lower(display_name) LIKE ?)
        ORDER BY xp DESC
        LIMIT 20
      `).all(excludeUserId, pattern, pattern);
    return rows.map((r) => toPublicUser(mapUserRow(r)));
  },
  async setUserRole(userId, role) {
    const db = getDatabase();
    const res = db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, userId);
    return Number(res.changes) > 0;
  },
  async setUserBlocked(userId, isBlocked) {
    const db = getDatabase();
    const res = db.prepare("UPDATE users SET is_blocked = ? WHERE id = ?").run(isBlocked ? 1 : 0, userId);
    return Number(res.changes) > 0;
  },
  async updatePasswordHash(userId, newHash) {
    const db = getDatabase();
    const res = db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(newHash, userId);
    return Number(res.changes) > 0;
  },
  async setEmailVerified(userId, verified) {
    const db = getDatabase();
    const res = db.prepare("UPDATE users SET email_verified = ? WHERE id = ?").run(verified ? 1 : 0, userId);
    return Number(res.changes) > 0;
  },
  async deleteUser(userId) {
    const db = getDatabase();
    const res = db.prepare("DELETE FROM users WHERE id = ?").run(userId);
    return Number(res.changes) > 0;
  }
};

// server/dal/verificationCodeRepository.ts
import crypto2 from "node:crypto";
function hashVerificationCode(code) {
  const salt = crypto2.randomBytes(16).toString("hex");
  const hash = crypto2.createHash("sha256").update(`${salt}:${code.trim()}`).digest("hex");
  return `${salt}:${hash}`;
}
function verifyVerificationCodeHash(code, storedHash) {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualHex = crypto2.createHash("sha256").update(`${salt}:${code.trim()}`).digest("hex");
  const expectedBuf = Buffer.from(expectedHex, "hex");
  const actualBuf = Buffer.from(actualHex, "hex");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto2.timingSafeEqual(expectedBuf, actualBuf);
}
function generateSixDigitCode() {
  return String(crypto2.randomInt(1e5, 1e6));
}
function mapRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    codeHash: row.code_hash,
    purpose: row.purpose,
    expiresAt: row.expires_at,
    attempts: row.attempts,
    consumed: Boolean(row.consumed),
    createdAt: row.created_at
  };
}
var verificationCodeRepository = {
  async findLatest(userId, purpose) {
    const db = getDatabase();
    const row = db.prepare(`
        SELECT * FROM verification_codes
        WHERE user_id = ? AND purpose = ?
        ORDER BY id DESC
        LIMIT 1
      `).get(userId, purpose);
    return row ? mapRow(row) : null;
  },
  async findLatestActive(userId, purpose) {
    const db = getDatabase();
    const row = db.prepare(`
        SELECT * FROM verification_codes
        WHERE user_id = ? AND purpose = ? AND consumed = 0
        ORDER BY id DESC
        LIMIT 1
      `).get(userId, purpose);
    return row ? mapRow(row) : null;
  },
  async createCode(params) {
    const db = getDatabase();
    const now = /* @__PURE__ */ new Date();
    const expires = new Date(now.getTime() + (params.ttlMinutes ?? 15) * 60 * 1e3);
    db.prepare(`
      UPDATE verification_codes
      SET consumed = 1
      WHERE user_id = ? AND purpose = ? AND consumed = 0
    `).run(params.userId, params.purpose);
    const info = db.prepare(`
        INSERT INTO verification_codes (user_id, code_hash, purpose, expires_at, attempts, consumed, created_at)
        VALUES (?, ?, ?, ?, 0, 0, ?)
      `).run(
      params.userId,
      hashVerificationCode(params.code),
      params.purpose,
      expires.toISOString(),
      now.toISOString()
    );
    const created = db.prepare("SELECT * FROM verification_codes WHERE id = ?").get(Number(info.lastInsertRowid));
    if (!created) {
      throw new Error("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0437\u0434\u0430\u0442\u044C \u043A\u043E\u0434 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F");
    }
    return mapRow(created);
  },
  async incrementAttempts(id) {
    const db = getDatabase();
    db.prepare("UPDATE verification_codes SET attempts = attempts + 1 WHERE id = ?").run(id);
  },
  async markConsumed(id) {
    const db = getDatabase();
    db.prepare("UPDATE verification_codes SET consumed = 1 WHERE id = ?").run(id);
  }
};

// server/services/emailService.ts
import nodemailer from "nodemailer";
function createTransporter() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user && pass ? { user, pass } : void 0
  });
}
var emailService = {
  isSmtpConfigured() {
    return Boolean(process.env.SMTP_HOST?.trim());
  },
  async sendVerificationCode(params) {
    const transporter = createTransporter();
    const isVerify = params.purpose === "verify_email";
    const subject = isVerify ? "LexiForge \u2014 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0435 \u044D\u043B\u0435\u043A\u0442\u0440\u043E\u043D\u043D\u043E\u0439 \u043F\u043E\u0447\u0442\u044B" : "LexiForge \u2014 \u043A\u043E\u0434 \u0434\u043B\u044F \u0441\u0431\u0440\u043E\u0441\u0430 \u043F\u0430\u0440\u043E\u043B\u044F";
    const heading = isVerify ? "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0435 \u043F\u043E\u0447\u0442\u044B" : "\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u0434\u043E\u0441\u0442\u0443\u043F\u0430";
    const bodyText = isVerify ? `\u0412\u0430\u0448 \u043A\u043E\u0434 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F email \u0432 LexiForge: ${params.code}. \u0421\u0440\u043E\u043A \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u2014 15 \u043C\u0438\u043D\u0443\u0442.` : `\u0412\u0430\u0448 \u043A\u043E\u0434 \u0434\u043B\u044F \u0441\u0431\u0440\u043E\u0441\u0430 \u043F\u0430\u0440\u043E\u043B\u044F \u0432 LexiForge: ${params.code}. \u0421\u0440\u043E\u043A \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u2014 15 \u043C\u0438\u043D\u0443\u0442. \u0415\u0441\u043B\u0438 \u0432\u044B \u043D\u0435 \u0437\u0430\u043F\u0440\u0430\u0448\u0438\u0432\u0430\u043B\u0438 \u0441\u0431\u0440\u043E\u0441, \u043F\u0440\u043E\u0441\u0442\u043E \u043F\u0440\u043E\u0438\u0433\u043D\u043E\u0440\u0438\u0440\u0443\u0439\u0442\u0435 \u044D\u0442\u043E \u043F\u0438\u0441\u044C\u043C\u043E.`;
    if (!transporter) {
      const allowPreview = process.env.NODE_ENV !== "production";
      if (allowPreview) {
        console.info(`[LexiForge][SMTP disabled] ${params.purpose} for ${params.to}: ${params.code}`);
      } else {
        console.warn("[LexiForge] SMTP_HOST \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D \u0432 production \u2014 \u043F\u0438\u0441\u044C\u043C\u043E \u043D\u0435 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043E.");
      }
      return {
        deliveredViaSmtp: false,
        previewCode: allowPreview ? params.code : void 0
      };
    }
    const from = process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim() || "noreply@lexiforge.local";
    await transporter.sendMail({
      from,
      to: params.to,
      subject,
      text: bodyText,
      html: `
        <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #d9d0c1; background: #fbf8f3; color: #2b2623;">
          <h2 style="margin-top: 0;">${heading}</h2>
          <p style="font-size: 15px; line-height: 1.5;">\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u043E\u0434\u043D\u043E\u0440\u0430\u0437\u043E\u0432\u044B\u0439 \u0448\u0435\u0441\u0442\u0438\u0437\u043D\u0430\u0447\u043D\u044B\u0439 \u043A\u043E\u0434 (\u0434\u0435\u0439\u0441\u0442\u0432\u0443\u0435\u0442 15 \u043C\u0438\u043D\u0443\u0442):</p>
          <div style="font-family: 'Courier New', monospace; font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 18px; background: #fff; border: 1px solid #cfc4b2; text-align: center; margin: 18px 0;">
            ${params.code}
          </div>
          <p style="font-size: 12px; color: #6e645c;">\u0415\u0441\u043B\u0438 \u0432\u044B \u043D\u0435 \u0437\u0430\u043F\u0440\u0430\u0448\u0438\u0432\u0430\u043B\u0438 \u044D\u0442\u043E \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435, \u043F\u0440\u043E\u0441\u0442\u043E \u043F\u0440\u043E\u0438\u0433\u043D\u043E\u0440\u0438\u0440\u0443\u0439\u0442\u0435 \u043F\u0438\u0441\u044C\u043C\u043E.</p>
        </div>
      `
    });
    return { deliveredViaSmtp: true };
  }
};

// server/services/authService.ts
var configuredSecret = process.env.SESSION_SECRET?.trim();
if (!configuredSecret && process.env.NODE_ENV === "production") {
  console.warn(
    "[LexiForge] SESSION_SECRET \u043D\u0435 \u0437\u0430\u0434\u0430\u043D \u0432 production-\u043E\u043A\u0440\u0443\u0436\u0435\u043D\u0438\u0438. \u041F\u0440\u0438 \u043F\u0435\u0440\u0435\u0437\u0430\u043F\u0443\u0441\u043A\u0435 \u0441\u0435\u0440\u0432\u0435\u0440\u0430 \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0435 \u0441\u0435\u0441\u0441\u0438\u0438 \u0431\u0443\u0434\u0443\u0442 \u0441\u0431\u0440\u043E\u0448\u0435\u043D\u044B."
  );
}
var SESSION_SECRET = configuredSecret || crypto3.randomBytes(32).toString("hex");
var TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1e3;
function signAuthToken(user) {
  const payload = {
    uid: user.id,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = crypto3.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${signature}`;
}
function verifyAuthTokenSignature(token) {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const expectedSig = crypto3.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto3.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!payload.uid || !payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
var ServiceError = class extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
};
function isValidLanguage(code) {
  return SUPPORTED_LANGUAGES.some((l) => l.code === code);
}
var authService = {
  async getBootstrapStatus() {
    const hasAdmin = await userRepository.hasAnyAdmin();
    return { needsAdminSetup: !hasAdmin };
  },
  async getPublicUserById(userId) {
    const record = await userRepository.findById(userId);
    return record ? toPublicUser(record) : null;
  },
  async updateProfile(userId, payload) {
    const updates = {};
    if (payload.displayName !== void 0) {
      const value = String(payload.displayName).trim();
      if (value.length < 1 || value.length > 80) {
        throw new ServiceError("\u0418\u043C\u044F \u0434\u043E\u043B\u0436\u043D\u043E \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043E\u0442 1 \u0434\u043E 80 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
      }
      updates.displayName = value;
    }
    if (payload.targetLanguage !== void 0) {
      const value = String(payload.targetLanguage).trim();
      if (!isValidLanguage(value)) {
        throw new ServiceError("\u0412\u044B\u0431\u0440\u0430\u043D \u043D\u0435\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043C\u044B\u0439 \u0438\u0437\u0443\u0447\u0430\u0435\u043C\u044B\u0439 \u044F\u0437\u044B\u043A");
      }
      updates.targetLanguage = value;
    }
    if (payload.nativeLanguage !== void 0) {
      const value = String(payload.nativeLanguage).trim();
      if (value.length < 1 || value.length > 40) {
        throw new ServiceError("\u0420\u043E\u0434\u043D\u043E\u0439 \u044F\u0437\u044B\u043A \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043E\u0442 1 \u0434\u043E 40 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
      }
      updates.nativeLanguage = value;
    }
    if (payload.bio !== void 0) {
      const value = String(payload.bio).trim();
      if (value.length > 400) {
        throw new ServiceError("\u041E\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u043F\u0440\u043E\u0444\u0438\u043B\u044F \u043D\u0435 \u0434\u043E\u043B\u0436\u043D\u043E \u043F\u0440\u0435\u0432\u044B\u0448\u0430\u0442\u044C 400 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
      }
      updates.bio = value;
    }
    if (payload.dailyGoal !== void 0) {
      const goal = Number(payload.dailyGoal);
      if (!Number.isInteger(goal) || goal < 10 || goal > 500) {
        throw new ServiceError("\u0414\u043D\u0435\u0432\u043D\u0430\u044F \u0446\u0435\u043B\u044C \u0434\u043E\u043B\u0436\u043D\u0430 \u0431\u044B\u0442\u044C \u0446\u0435\u043B\u044B\u043C \u0447\u0438\u0441\u043B\u043E\u043C \u043E\u0442 10 \u0434\u043E 500 XP");
      }
      updates.dailyGoal = goal;
    }
    const updated = await userRepository.updateProfile(userId, updates);
    if (!updated) {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D", 404);
    }
    return updated;
  },
  async bootstrapFirstAdmin(params) {
    if (process.env.ADMIN_PASSWORD?.trim()) {
      throw new ServiceError("\u0410\u0434\u043C\u0438\u043D\u0438\u0441\u0442\u0440\u0430\u0442\u043E\u0440 \u0443\u0436\u0435 \u0441\u043E\u0437\u0434\u0430\u043D", 403);
    }
    const hasAdmin = await userRepository.hasAnyAdmin();
    if (hasAdmin) {
      throw new ServiceError("\u0410\u0434\u043C\u0438\u043D\u0438\u0441\u0442\u0440\u0430\u0442\u043E\u0440 \u0443\u0436\u0435 \u0437\u0430\u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0438\u0440\u043E\u0432\u0430\u043D \u0432 \u0441\u0438\u0441\u0442\u0435\u043C\u0435", 403);
    }
    const username = params.username?.trim();
    const email = params.email?.trim();
    const password = params.password ?? "";
    const displayName = params.displayName?.trim() || "\u0410\u0434\u043C\u0438\u043D\u0438\u0441\u0442\u0440\u0430\u0442\u043E\u0440";
    if (!username || username.length < 3 || username.length > 40) {
      throw new ServiceError("\u041B\u043E\u0433\u0438\u043D \u0430\u0434\u043C\u0438\u043D\u0438\u0441\u0442\u0440\u0430\u0442\u043E\u0440\u0430 \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043E\u0442 3 \u0434\u043E 40 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
    }
    if (!email || !email.includes("@")) {
      throw new ServiceError("\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 email");
    }
    if (password.length < 6) {
      throw new ServiceError("\u041F\u0430\u0440\u043E\u043B\u044C \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043C\u0438\u043D\u0438\u043C\u0443\u043C 6 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
    }
    const existing = await userRepository.findByLogin(email) || await userRepository.findByLogin(username);
    if (existing) {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u0441 \u0442\u0430\u043A\u0438\u043C \u043B\u043E\u0433\u0438\u043D\u043E\u043C \u0438\u043B\u0438 email \u0443\u0436\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442", 409);
    }
    const user = await userRepository.createUser({
      username,
      email,
      passwordHash: await hashPasswordAsync(password),
      displayName,
      role: "admin",
      targetLanguage: "en"
    });
    const token = signAuthToken(user);
    return { user, token };
  },
  async registerUser(params) {
    const username = params.username?.trim() ?? "";
    const email = params.email?.trim() ?? "";
    const password = params.password ?? "";
    const displayName = params.displayName?.trim() || username;
    const rawLang = params.targetLanguage ?? "en";
    const targetLanguage = isValidLanguage(rawLang) ? rawLang : "en";
    if (username.length < 3 || username.length > 40 || !/^[a-zA-Z0-9_.-]+$/.test(username)) {
      throw new ServiceError(
        "\u041B\u043E\u0433\u0438\u043D \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043E\u0442 3 \u0434\u043E 40 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432 (\u043B\u0430\u0442\u0438\u043D\u0438\u0446\u0430, \u0446\u0438\u0444\u0440\u044B, _ \u0438\u043B\u0438 -)"
      );
    }
    if (!email.includes("@") || email.length < 5 || email.length > 120) {
      throw new ServiceError("\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u0430\u0434\u0440\u0435\u0441 \u044D\u043B\u0435\u043A\u0442\u0440\u043E\u043D\u043D\u043E\u0439 \u043F\u043E\u0447\u0442\u044B");
    }
    if (password.length < 6) {
      throw new ServiceError("\u041F\u0430\u0440\u043E\u043B\u044C \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043D\u0435 \u043C\u0435\u043D\u0435\u0435 6 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
    }
    if (displayName.length > 80) {
      throw new ServiceError("\u0418\u043C\u044F \u0434\u043E\u043B\u0436\u043D\u043E \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043D\u0435 \u0431\u043E\u043B\u0435\u0435 80 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
    }
    const duplicateEmail = await userRepository.findByLogin(email);
    if (duplicateEmail) {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u0441 \u0442\u0430\u043A\u0438\u043C email \u0443\u0436\u0435 \u0437\u0430\u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0438\u0440\u043E\u0432\u0430\u043D", 409);
    }
    const duplicateUsername = await userRepository.findByLogin(username);
    if (duplicateUsername) {
      throw new ServiceError("\u042D\u0442\u043E\u0442 \u043B\u043E\u0433\u0438\u043D \u0443\u0436\u0435 \u0437\u0430\u043D\u044F\u0442", 409);
    }
    const user = await userRepository.createUser({
      username,
      email,
      passwordHash: await hashPasswordAsync(password),
      displayName,
      role: "user",
      targetLanguage
    });
    const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === targetLanguage);
    if (langMeta?.hasCuratedCatalog) {
      const starterCatalog = await dictionaryRepository.listCatalog(targetLanguage);
      const starterWords = starterCatalog.filter((c) => c.kind === "word").slice(0, 6);
      const starterGrammar = starterCatalog.filter((c) => c.kind === "grammar").slice(0, 2);
      for (const item of [...starterWords, ...starterGrammar]) {
        await dictionaryRepository.createEntry({
          userId: user.id,
          language: item.language,
          kind: item.kind,
          term: item.term,
          translation: item.translation,
          transcription: item.transcription,
          exampleSentence: item.exampleSentence,
          grammarNote: item.grammarNote
        });
      }
    }
    const token = signAuthToken(user);
    return { user, token };
  },
  async loginUser(params) {
    const login = params.login?.trim() ?? "";
    const password = params.password ?? "";
    if (!login || !password) {
      throw new ServiceError("\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u043B\u043E\u0433\u0438\u043D (\u0438\u043B\u0438 email) \u0438 \u043F\u0430\u0440\u043E\u043B\u044C");
    }
    const record = await userRepository.findByLogin(login);
    if (!record || !await verifyPasswordAsync(password, record.passwordHash)) {
      throw new ServiceError("\u041D\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u043B\u043E\u0433\u0438\u043D \u0438\u043B\u0438 \u043F\u0430\u0440\u043E\u043B\u044C", 401);
    }
    if (record.isBlocked) {
      throw new ServiceError("\u0423\u0447\u0451\u0442\u043D\u0430\u044F \u0437\u0430\u043F\u0438\u0441\u044C \u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u0430 \u0430\u0434\u043C\u0438\u043D\u0438\u0441\u0442\u0440\u0430\u0442\u043E\u0440\u043E\u043C", 403);
    }
    const pub = toPublicUser(record);
    const token = signAuthToken(pub);
    return { user: pub, token };
  },
  async changePassword(userId, currentPassword, newPassword) {
    if (!currentPassword || !newPassword) {
      throw new ServiceError("\u0417\u0430\u043F\u043E\u043B\u043D\u0438\u0442\u0435 \u0442\u0435\u043A\u0443\u0449\u0438\u0439 \u0438 \u043D\u043E\u0432\u044B\u0439 \u043F\u0430\u0440\u043E\u043B\u044C");
    }
    if (newPassword.length < 6) {
      throw new ServiceError("\u041D\u043E\u0432\u044B\u0439 \u043F\u0430\u0440\u043E\u043B\u044C \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043C\u0438\u043D\u0438\u043C\u0443\u043C 6 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
    }
    const record = await userRepository.findById(userId);
    if (!record) {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D", 404);
    }
    if (!await verifyPasswordAsync(currentPassword, record.passwordHash)) {
      throw new ServiceError("\u0422\u0435\u043A\u0443\u0449\u0438\u0439 \u043F\u0430\u0440\u043E\u043B\u044C \u0443\u043A\u0430\u0437\u0430\u043D \u043D\u0435\u0432\u0435\u0440\u043D\u043E", 400);
    }
    const ok = await userRepository.updatePasswordHash(
      userId,
      await hashPasswordAsync(newPassword)
    );
    if (!ok) {
      throw new ServiceError("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0431\u043D\u043E\u0432\u0438\u0442\u044C \u043F\u0430\u0440\u043E\u043B\u044C", 500);
    }
  },
  async requestPasswordReset(emailInput) {
    const email = emailInput.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      throw new ServiceError("\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u0430\u0434\u0440\u0435\u0441 \u044D\u043B\u0435\u043A\u0442\u0440\u043E\u043D\u043D\u043E\u0439 \u043F\u043E\u0447\u0442\u044B");
    }
    const neutralMsg = "\u0415\u0441\u043B\u0438 \u0430\u043A\u043A\u0430\u0443\u043D\u0442 \u0441 \u0442\u0430\u043A\u0438\u043C email \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442, \u043D\u0430 \u043D\u0435\u0433\u043E \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D \u043A\u043E\u0434 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F (\u0434\u0435\u0439\u0441\u0442\u0432\u0443\u0435\u0442 15 \u043C\u0438\u043D\u0443\u0442).";
    const record = await userRepository.findByLogin(email);
    if (!record || record.isBlocked) {
      return { message: neutralMsg, deliveredViaSmtp: false };
    }
    const latest = await verificationCodeRepository.findLatest(record.id, "reset_password");
    if (latest) {
      const elapsedMs = Date.now() - new Date(latest.createdAt).getTime();
      if (elapsedMs < 60 * 1e3) {
        const waitSec = Math.ceil((60 * 1e3 - elapsedMs) / 1e3);
        throw new ServiceError(`\u041F\u043E\u0432\u0442\u043E\u0440\u043D\u0430\u044F \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0430 \u043A\u043E\u0434\u0430 \u0431\u0443\u0434\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430 \u0447\u0435\u0440\u0435\u0437 ${waitSec} \u0441`, 429);
      }
    }
    const code = generateSixDigitCode();
    await verificationCodeRepository.createCode({
      userId: record.id,
      purpose: "reset_password",
      code,
      ttlMinutes: 15
    });
    const sent = await emailService.sendVerificationCode({
      to: record.email,
      code,
      purpose: "reset_password"
    });
    return {
      message: neutralMsg,
      deliveredViaSmtp: sent.deliveredViaSmtp,
      previewCode: sent.previewCode
    };
  },
  async resetPasswordWithCode(params) {
    const email = params.email.trim().toLowerCase();
    const code = params.code.trim();
    const newPassword = params.newPassword ?? "";
    if (!email || !email.includes("@")) {
      throw new ServiceError("\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 email");
    }
    if (!/^\d{6}$/.test(code)) {
      throw new ServiceError("\u041A\u043E\u0434 \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0441\u0442\u043E\u044F\u0442\u044C \u0438\u0437 6 \u0446\u0438\u0444\u0440");
    }
    if (newPassword.length < 6) {
      throw new ServiceError("\u041D\u043E\u0432\u044B\u0439 \u043F\u0430\u0440\u043E\u043B\u044C \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043C\u0438\u043D\u0438\u043C\u0443\u043C 6 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
    }
    const record = await userRepository.findByLogin(email);
    if (!record || record.isBlocked) {
      throw new ServiceError("\u041D\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u0438\u043B\u0438 \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043D\u044B\u0439 \u043A\u043E\u0434 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F", 400);
    }
    const activeCode = await verificationCodeRepository.findLatestActive(
      record.id,
      "reset_password"
    );
    if (!activeCode) {
      throw new ServiceError("\u0410\u043A\u0442\u0438\u0432\u043D\u044B\u0439 \u043A\u043E\u0434 \u0441\u0431\u0440\u043E\u0441\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D. \u0417\u0430\u043F\u0440\u043E\u0441\u0438\u0442\u0435 \u043D\u043E\u0432\u044B\u0439 \u043A\u043E\u0434.", 400);
    }
    if (new Date(activeCode.expiresAt).getTime() < Date.now()) {
      await verificationCodeRepository.markConsumed(activeCode.id);
      throw new ServiceError("\u0421\u0440\u043E\u043A \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u043A\u043E\u0434\u0430 \u0438\u0441\u0442\u0451\u043A. \u0417\u0430\u043F\u0440\u043E\u0441\u0438\u0442\u0435 \u043D\u043E\u0432\u044B\u0439 \u043A\u043E\u0434.", 400);
    }
    if (activeCode.attempts >= 5) {
      await verificationCodeRepository.markConsumed(activeCode.id);
      throw new ServiceError("\u041F\u0440\u0435\u0432\u044B\u0448\u0435\u043D\u043E \u0447\u0438\u0441\u043B\u043E \u043F\u043E\u043F\u044B\u0442\u043E\u043A. \u0417\u0430\u043F\u0440\u043E\u0441\u0438\u0442\u0435 \u043D\u043E\u0432\u044B\u0439 \u043A\u043E\u0434.", 429);
    }
    if (!verifyVerificationCodeHash(code, activeCode.codeHash)) {
      await verificationCodeRepository.incrementAttempts(activeCode.id);
      throw new ServiceError("\u041D\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u043A\u043E\u0434 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F", 400);
    }
    await verificationCodeRepository.markConsumed(activeCode.id);
    await userRepository.updatePasswordHash(record.id, await hashPasswordAsync(newPassword));
  },
  async sendEmailVerification(userId) {
    const record = await userRepository.findById(userId);
    if (!record) {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D", 404);
    }
    if (record.emailVerified) {
      return { message: "\u0410\u0434\u0440\u0435\u0441 \u044D\u043B\u0435\u043A\u0442\u0440\u043E\u043D\u043D\u043E\u0439 \u043F\u043E\u0447\u0442\u044B \u0443\u0436\u0435 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043D.", deliveredViaSmtp: false };
    }
    const latest = await verificationCodeRepository.findLatest(userId, "verify_email");
    if (latest) {
      const elapsedMs = Date.now() - new Date(latest.createdAt).getTime();
      if (elapsedMs < 60 * 1e3) {
        const waitSec = Math.ceil((60 * 1e3 - elapsedMs) / 1e3);
        throw new ServiceError(`\u041F\u043E\u0432\u0442\u043E\u0440\u043D\u0430\u044F \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0430 \u043A\u043E\u0434\u0430 \u0431\u0443\u0434\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430 \u0447\u0435\u0440\u0435\u0437 ${waitSec} \u0441`, 429);
      }
    }
    const code = generateSixDigitCode();
    await verificationCodeRepository.createCode({
      userId,
      purpose: "verify_email",
      code,
      ttlMinutes: 15
    });
    const sent = await emailService.sendVerificationCode({
      to: record.email,
      code,
      purpose: "verify_email"
    });
    return {
      message: sent.deliveredViaSmtp ? "\u0428\u0435\u0441\u0442\u0438\u0437\u043D\u0430\u0447\u043D\u044B\u0439 \u043A\u043E\u0434 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D \u043D\u0430 \u0432\u0430\u0448 email." : "\u041A\u043E\u0434 \u0441\u0444\u043E\u0440\u043C\u0438\u0440\u043E\u0432\u0430\u043D (SMTP \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D \u0432 \u044D\u0442\u043E\u043C \u043E\u043A\u0440\u0443\u0436\u0435\u043D\u0438\u0438).",
      deliveredViaSmtp: sent.deliveredViaSmtp,
      previewCode: sent.previewCode
    };
  },
  async verifyEmailWithCode(userId, codeInput) {
    const code = codeInput.trim();
    if (!/^\d{6}$/.test(code)) {
      throw new ServiceError("\u041A\u043E\u0434 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0441\u0442\u043E\u044F\u0442\u044C \u0438\u0437 6 \u0446\u0438\u0444\u0440");
    }
    const activeCode = await verificationCodeRepository.findLatestActive(userId, "verify_email");
    if (!activeCode) {
      throw new ServiceError("\u0410\u043A\u0442\u0438\u0432\u043D\u044B\u0439 \u043A\u043E\u0434 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D. \u0417\u0430\u043F\u0440\u043E\u0441\u0438\u0442\u0435 \u043D\u043E\u0432\u044B\u0439.", 400);
    }
    if (new Date(activeCode.expiresAt).getTime() < Date.now()) {
      await verificationCodeRepository.markConsumed(activeCode.id);
      throw new ServiceError("\u0421\u0440\u043E\u043A \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u043A\u043E\u0434\u0430 \u0438\u0441\u0442\u0451\u043A. \u0417\u0430\u043F\u0440\u043E\u0441\u0438\u0442\u0435 \u043D\u043E\u0432\u044B\u0439.", 400);
    }
    if (activeCode.attempts >= 5) {
      await verificationCodeRepository.markConsumed(activeCode.id);
      throw new ServiceError("\u041F\u0440\u0435\u0432\u044B\u0448\u0435\u043D\u043E \u0447\u0438\u0441\u043B\u043E \u043F\u043E\u043F\u044B\u0442\u043E\u043A. \u0417\u0430\u043F\u0440\u043E\u0441\u0438\u0442\u0435 \u043D\u043E\u0432\u044B\u0439 \u043A\u043E\u0434.", 429);
    }
    if (!verifyVerificationCodeHash(code, activeCode.codeHash)) {
      await verificationCodeRepository.incrementAttempts(activeCode.id);
      throw new ServiceError("\u041D\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u043A\u043E\u0434 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F", 400);
    }
    await verificationCodeRepository.markConsumed(activeCode.id);
    await userRepository.setEmailVerified(userId, true);
    const updated = await userRepository.findById(userId);
    if (!updated) {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D", 404);
    }
    return toPublicUser(updated);
  },
  async resolveAuthenticatedUser(token) {
    const payload = verifyAuthTokenSignature(token);
    if (!payload) return null;
    const record = await userRepository.findById(payload.uid);
    if (!record || record.isBlocked) return null;
    return toPublicUser(record);
  }
};

// server/middleware/authMiddleware.ts
var COOKIE_NAME = "lexiforge_session";
function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}
function setSessionCookie(req, res, token) {
  const isHttps = req.secure || req.headers["x-forwarded-proto"] === "https" || (req.headers.origin?.startsWith("https://") ?? false);
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? "none" : "lax",
    partitioned: isHttps,
    maxAge: 7 * 24 * 60 * 60 * 1e3,
    path: "/"
  });
}
function clearSessionCookie(req, res) {
  const isHttps = req.secure || req.headers["x-forwarded-proto"] === "https" || (req.headers.origin?.startsWith("https://") ?? false);
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? "none" : "lax",
    partitioned: isHttps,
    path: "/"
  });
}
async function authenticateRequest(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    let token;
    let usedCookie = false;
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    } else {
      const cookies = parseCookies(req.headers.cookie);
      if (cookies[COOKIE_NAME]) {
        token = cookies[COOKIE_NAME];
        usedCookie = true;
      }
    }
    if (usedCookie && ["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
      const requestedWith = req.headers["x-requested-with"];
      const origin = req.headers.origin;
      const host = req.headers["x-forwarded-host"] || req.headers.host;
      let sameOrigin = false;
      if (origin && host) {
        try {
          sameOrigin = new URL(origin).host === host;
        } catch {
          sameOrigin = false;
        }
      }
      if (requestedWith !== "XMLHttpRequest" && !sameOrigin) {
        res.status(403).json({ error: "\u0417\u0430\u0433\u043E\u043B\u043E\u0432\u043E\u043A \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438 \u043D\u0435 \u043F\u0440\u043E\u0448\u0451\u043B \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0443" });
        return;
      }
    }
    if (token) {
      const user = await authService.resolveAuthenticatedUser(token);
      if (user) {
        req.user = user;
        req.authToken = token;
      }
    }
    next();
  } catch (err) {
    next(err);
  }
}
function requireAuth(req, res, next) {
  if (!req.user) {
    res.status(401).json({ error: "\u0422\u0440\u0435\u0431\u0443\u0435\u0442\u0441\u044F \u0430\u0443\u0442\u0435\u043D\u0442\u0438\u0444\u0438\u043A\u0430\u0446\u0438\u044F" });
    return;
  }
  next();
}
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401).json({ error: "\u0422\u0440\u0435\u0431\u0443\u0435\u0442\u0441\u044F \u0430\u0443\u0442\u0435\u043D\u0442\u0438\u0444\u0438\u043A\u0430\u0446\u0438\u044F" });
      return;
    }
    if (req.user.role !== role) {
      res.status(403).json({ error: "\u041D\u0435\u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u043E \u043F\u0440\u0430\u0432 \u0434\u043B\u044F \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u044F \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F" });
      return;
    }
    next();
  };
}

// server/dal/statsRepository.ts
var statsRepository = {
  async recordSession(params) {
    const db = getDatabase();
    db.prepare(`
      INSERT INTO exercise_sessions
        (user_id, language, mode, total_items, correct_items, accuracy, xp_earned, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      params.userId,
      params.language,
      params.mode,
      params.totalItems,
      params.correctItems,
      params.accuracy,
      params.xpEarned,
      (/* @__PURE__ */ new Date()).toISOString()
    );
  },
  async getUserStats(userId) {
    const db = getDatabase();
    const userRow = db.prepare("SELECT xp, streak_days, daily_goal FROM users WHERE id = ?").get(userId);
    if (!userRow) return null;
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const wordAgg = db.prepare(`
        SELECT
          COUNT(*) as totalWords,
          SUM(CASE WHEN mastery_level >= 3 THEN 1 ELSE 0 END) as masteredWords,
          SUM(CASE WHEN next_review_at <= ? THEN 1 ELSE 0 END) as dueForReview,
          SUM(CASE WHEN kind = 'grammar' THEN 1 ELSE 0 END) as grammarCount
        FROM dictionary_entries
        WHERE user_id = ?
      `).get(nowIso, userId);
    const sessAgg = db.prepare(`
        SELECT
          COUNT(*) as totalSessions,
          AVG(accuracy) as avgAcc
        FROM exercise_sessions
        WHERE user_id = ?
      `).get(userId);
    const byLangRows = db.prepare(`
        SELECT
          language,
          COUNT(*) as count,
          SUM(CASE WHEN mastery_level >= 3 THEN 1 ELSE 0 END) as mastered
        FROM dictionary_entries
        WHERE user_id = ?
        GROUP BY language
      `).all(userId);
    const todayDate = nowIso.slice(0, 10);
    const todayRow = db.prepare(`
        SELECT COALESCE(SUM(xp_earned), 0) as todayXp
        FROM exercise_sessions
        WHERE user_id = ? AND substr(created_at, 1, 10) = ?
      `).get(userId, todayDate);
    const dailyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const dateStr = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
      const dayRow = db.prepare(`
          SELECT
            COUNT(*) as exercisesCount,
            COALESCE(SUM(total_items), 0) as wordsReviewed,
            COALESCE(SUM(xp_earned), 0) as xpEarned
          FROM exercise_sessions
          WHERE user_id = ? AND substr(created_at, 1, 10) = ?
        `).get(userId, dateStr);
      dailyActivity.push({
        date: dateStr,
        exercisesCount: dayRow.exercisesCount,
        wordsReviewed: dayRow.wordsReviewed,
        xpEarned: dayRow.xpEarned
      });
    }
    const recentRows = db.prepare(`
        SELECT id, language, mode, total_items, correct_items, accuracy, xp_earned, created_at
        FROM exercise_sessions
        WHERE user_id = ?
        ORDER BY created_at DESC, id DESC
        LIMIT 10
      `).all(userId);
    const recentSessions = recentRows.map((r) => ({
      id: r.id,
      language: r.language,
      mode: r.mode,
      totalItems: r.total_items,
      correctItems: r.correct_items,
      accuracy: r.accuracy,
      xpEarned: r.xp_earned,
      createdAt: r.created_at
    }));
    return {
      totalWords: wordAgg.totalWords,
      masteredWords: wordAgg.masteredWords ?? 0,
      dueForReview: wordAgg.dueForReview ?? 0,
      grammarCount: wordAgg.grammarCount ?? 0,
      totalSessions: sessAgg.totalSessions,
      averageAccuracy: Math.round(sessAgg.avgAcc ?? 0),
      xp: userRow.xp,
      streakDays: userRow.streak_days,
      dailyGoal: userRow.daily_goal,
      todayXp: todayRow.todayXp,
      byLanguage: byLangRows.map((r) => ({
        language: r.language,
        count: r.count,
        mastered: r.mastered ?? 0
      })),
      dailyActivity,
      recentSessions
    };
  },
  async getAdminStats() {
    const db = getDatabase();
    const sevenDaysAgo = new Date(Date.now() - 7 * 864e5).toISOString();
    const userTotals = db.prepare(`
        SELECT
          COUNT(*) as totalUsers,
          SUM(CASE WHEN last_active_at >= ? THEN 1 ELSE 0 END) as activeUsers7d,
          SUM(CASE WHEN is_blocked = 1 THEN 1 ELSE 0 END) as blockedUsers
        FROM users
      `).get(sevenDaysAgo);
    const dictTotals = db.prepare("SELECT COUNT(*) as cnt FROM dictionary_entries").get();
    const sessTotals = db.prepare("SELECT COUNT(*) as cnt, AVG(accuracy) as avgAcc FROM exercise_sessions").get();
    const langRows = db.prepare(`
        SELECT
          u.target_language as language,
          COUNT(DISTINCT u.id) as learners,
          (SELECT COUNT(*) FROM dictionary_entries d WHERE d.language = u.target_language) as entries
        FROM users u
        GROUP BY u.target_language
      `).all();
    const userListRows = db.prepare(`
        SELECT
          u.id, u.username, u.email, u.display_name, u.role, u.target_language,
          u.native_language, u.bio, u.daily_goal, u.xp, u.streak_days,
          u.is_blocked, u.created_at, u.last_active_at,
          (SELECT COUNT(*) FROM dictionary_entries d WHERE d.user_id = u.id) as wordsCount,
          (SELECT COUNT(*) FROM exercise_sessions s WHERE s.user_id = u.id) as sessionsCount,
          (SELECT COALESCE(ROUND(AVG(s.accuracy)), 0) FROM exercise_sessions s WHERE s.user_id = u.id) as avgAccuracy
        FROM users u
        ORDER BY u.created_at DESC
      `).all();
    return {
      totalUsers: userTotals.totalUsers,
      activeUsers7d: userTotals.activeUsers7d ?? 0,
      blockedUsers: userTotals.blockedUsers ?? 0,
      totalDictionaryEntries: dictTotals.cnt,
      totalExerciseSessions: sessTotals.cnt,
      averagePlatformAccuracy: Math.round(sessTotals.avgAcc ?? 0),
      languageDistribution: langRows,
      users: userListRows.map((u) => ({
        id: u.id,
        username: u.username,
        email: u.email,
        displayName: u.display_name,
        role: u.role,
        targetLanguage: u.target_language,
        nativeLanguage: u.native_language,
        bio: u.bio,
        dailyGoal: u.daily_goal,
        xp: u.xp,
        streakDays: u.streak_days,
        isBlocked: Boolean(u.is_blocked),
        createdAt: u.created_at,
        lastActiveAt: u.last_active_at,
        wordsCount: u.wordsCount,
        sessionsCount: u.sessionsCount,
        avgAccuracy: u.avgAccuracy
      }))
    };
  }
};

// server/utils/csvCatalog.ts
var MAX_IMPORT_ROWS = 25e3;
var VALID_LEVELS = /* @__PURE__ */ new Set(["A1", "A2", "B1", "B2", "C1"]);
function stripBom(input) {
  return input.charCodeAt(0) === 65279 ? input.slice(1) : input;
}
function detectDelimiter(sampleLine) {
  let inQuotes = false;
  let commas = 0;
  let semis = 0;
  let tabs = 0;
  for (let i = 0; i < sampleLine.length; i++) {
    const ch = sampleLine[i];
    if (ch === '"') {
      if (inQuotes && sampleLine[i + 1] === '"') {
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (!inQuotes) {
      if (ch === ",") commas += 1;
      else if (ch === ";") semis += 1;
      else if (ch === "	") tabs += 1;
    }
  }
  if (tabs >= commas && tabs >= semis && tabs > 0) return "	";
  if (semis > commas) return ";";
  return ",";
}
function parseDelimitedRows(rawContent, delimiter) {
  const text = stripBom(rawContent);
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const sep = delimiter ?? detectDelimiter(firstLine);
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === sep) {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") {
        i += 1;
      }
      row.push(field);
      field = "";
      if (row.some((cell) => cell.trim().length > 0)) {
        rows.push(row);
      }
      row = [];
    } else if (ch === "\n") {
      row.push(field);
      field = "";
      if (row.some((cell) => cell.trim().length > 0)) {
        rows.push(row);
      }
      row = [];
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some((cell) => cell.trim().length > 0)) {
    rows.push(row);
  }
  return rows;
}
var HEADER_ALIASES = {
  term: "term",
  word: "term",
  front: "term",
  headword: "term",
  phrase: "term",
  \u0441\u043B\u043E\u0432\u043E: "term",
  \u0442\u0435\u0440\u043C\u0438\u043D: "term",
  translation: "translation",
  meaning: "translation",
  back: "translation",
  gloss: "translation",
  definition: "translation",
  \u043F\u0435\u0440\u0435\u0432\u043E\u0434: "translation",
  \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435: "translation",
  kind: "kind",
  type: "kind",
  category: "kind",
  \u0442\u0438\u043F: "kind",
  level: "level",
  cefr: "level",
  rank: "level",
  \u0443\u0440\u043E\u0432\u0435\u043D\u044C: "level",
  topic: "topic",
  theme: "topic",
  tag: "topic",
  tags: "topic",
  \u0442\u0435\u043C\u0430: "topic",
  transcription: "transcription",
  ipa: "transcription",
  phonetic: "transcription",
  pronunciation: "transcription",
  \u0442\u0440\u0430\u043D\u0441\u043A\u0440\u0438\u043F\u0446\u0438\u044F: "transcription",
  examplesentence: "exampleSentence",
  example_sentence: "exampleSentence",
  example: "exampleSentence",
  sentence: "exampleSentence",
  \u043F\u0440\u0438\u043C\u0435\u0440: "exampleSentence",
  grammarnote: "grammarNote",
  grammar_note: "grammarNote",
  note: "grammarNote",
  notes: "grammarNote",
  hint: "grammarNote",
  \u043F\u0440\u0438\u043C\u0435\u0447\u0430\u043D\u0438\u0435: "grammarNote",
  \u0437\u0430\u043C\u0435\u0442\u043A\u0430: "grammarNote"
};
function normalizeHeaderKey(header) {
  const cleaned = stripBom(header).trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (HEADER_ALIASES[cleaned]) return HEADER_ALIASES[cleaned];
  const compact = cleaned.replace(/_/g, "");
  return HEADER_ALIASES[compact] ?? null;
}
function normalizeKind(raw) {
  const val = String(raw ?? "").trim().toLowerCase();
  if (val === "grammar" || val === "phrase" || val === "\u0433\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430" || val === "\u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F") {
    return "grammar";
  }
  return "word";
}
function normalizeLevel(raw) {
  const val = String(raw ?? "").trim().toUpperCase();
  if (VALID_LEVELS.has(val)) {
    return val;
  }
  if (val.includes("A1")) return "A1";
  if (val.includes("A2")) return "A2";
  if (val.includes("B1")) return "B1";
  if (val.includes("B2")) return "B2";
  if (val.includes("C1") || val.includes("C2")) return "C1";
  return "B1";
}
function normalizeRecord(raw, language, rowLabel, errors) {
  const term = String(raw.term ?? "").trim();
  const translation = String(raw.translation ?? "").trim();
  if (!term) {
    if (errors.length < 20) errors.push(`${rowLabel}: \u043F\u0443\u0441\u0442\u043E\u0439 \u0442\u0435\u0440\u043C\u0438\u043D (term)`);
    return null;
  }
  if (term.length > 180) {
    if (errors.length < 20) errors.push(`${rowLabel}: \u0442\u0435\u0440\u043C\u0438\u043D \u0434\u043B\u0438\u043D\u043D\u0435\u0435 180 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432`);
    return null;
  }
  if (!translation) {
    if (errors.length < 20) errors.push(`${rowLabel} (\xAB${term.slice(0, 30)}\xBB): \u043F\u0443\u0441\u0442\u043E\u0439 \u043F\u0435\u0440\u0435\u0432\u043E\u0434`);
    return null;
  }
  if (translation.length > 240) {
    if (errors.length < 20) errors.push(`${rowLabel} (\xAB${term.slice(0, 30)}\xBB): \u043F\u0435\u0440\u0435\u0432\u043E\u0434 \u0434\u043B\u0438\u043D\u043D\u0435\u0435 240 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432`);
    return null;
  }
  return {
    language,
    kind: normalizeKind(typeof raw.kind === "string" ? raw.kind : void 0),
    level: normalizeLevel(typeof raw.level === "string" ? raw.level : void 0),
    topic: String(raw.topic ?? "").trim().slice(0, 80) || "\u0418\u043C\u043F\u043E\u0440\u0442",
    term,
    translation,
    transcription: String(raw.transcription ?? "").trim().slice(0, 120),
    exampleSentence: String(raw.exampleSentence ?? "").trim().slice(0, 320),
    grammarNote: String(raw.grammarNote ?? "").trim().slice(0, 260)
  };
}
function parseBulkImportContent(format, rawContent, language) {
  const content = stripBom(String(rawContent ?? "")).trim();
  if (!content) {
    return { items: [], invalidCount: 0, errors: ["\u0424\u0430\u0439\u043B \u0438\u043B\u0438 \u0442\u0435\u043A\u0441\u0442 \u0438\u043C\u043F\u043E\u0440\u0442\u0430 \u043F\u0443\u0441\u0442"], totalRows: 0 };
  }
  const items = [];
  const errors = [];
  let invalidCount = 0;
  if (format === "json") {
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      return {
        items: [],
        invalidCount: 1,
        errors: ["\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441 JSON. \u041E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F \u043C\u0430\u0441\u0441\u0438\u0432 \u043E\u0431\u044A\u0435\u043A\u0442\u043E\u0432 [{ term, translation, ... }]."],
        totalRows: 0
      };
    }
    const list = Array.isArray(parsed) ? parsed : parsed && typeof parsed === "object" && Array.isArray(parsed.items) ? parsed.items : parsed && typeof parsed === "object" && Array.isArray(parsed.entries) ? parsed.entries : null;
    if (!list) {
      return {
        items: [],
        invalidCount: 1,
        errors: ['JSON \u0434\u043E\u043B\u0436\u0435\u043D \u0431\u044B\u0442\u044C \u043C\u0430\u0441\u0441\u0438\u0432\u043E\u043C \u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u0438\u043B\u0438 \u043E\u0431\u044A\u0435\u043A\u0442\u043E\u043C \u0441 \u043F\u043E\u043B\u0435\u043C "items" / "entries".'],
        totalRows: 0
      };
    }
    const capped2 = list.slice(0, MAX_IMPORT_ROWS);
    capped2.forEach((entry, idx) => {
      if (!entry || typeof entry !== "object") {
        invalidCount += 1;
        if (errors.length < 20) errors.push(`\u0417\u0430\u043F\u0438\u0441\u044C #${idx + 1}: \u043E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F \u043E\u0431\u044A\u0435\u043A\u0442`);
        return;
      }
      const obj = entry;
      const mapped = {};
      for (const [key, value] of Object.entries(obj)) {
        const canonical = normalizeHeaderKey(key);
        if (canonical && mapped[canonical] === void 0) {
          mapped[canonical] = value;
        }
      }
      const card = normalizeRecord(mapped, language, `\u0417\u0430\u043F\u0438\u0441\u044C #${idx + 1}`, errors);
      if (card) {
        items.push(card);
      } else {
        invalidCount += 1;
      }
    });
    if (list.length > MAX_IMPORT_ROWS) {
      errors.push(`\u041E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u043D\u044B \u043F\u0435\u0440\u0432\u044B\u0435 ${MAX_IMPORT_ROWS} \u0441\u0442\u0440\u043E\u043A (\u043B\u0438\u043C\u0438\u0442 \u043E\u0434\u043D\u043E\u0439 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438).`);
    }
    return { items, invalidCount, errors, totalRows: list.length };
  }
  const rows = parseDelimitedRows(content);
  if (rows.length === 0) {
    return { items: [], invalidCount: 0, errors: ["\u041D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E \u043D\u0438 \u043E\u0434\u043D\u043E\u0439 \u0441\u0442\u0440\u043E\u043A\u0438 CSV/TSV"], totalRows: 0 };
  }
  const firstRowHeaders = rows[0].map((cell) => normalizeHeaderKey(cell));
  const hasHeaderRow = firstRowHeaders.includes("term") && firstRowHeaders.includes("translation");
  const dataRows = hasHeaderRow ? rows.slice(1) : rows;
  const capped = dataRows.slice(0, MAX_IMPORT_ROWS);
  capped.forEach((cells, idx) => {
    const lineNum = hasHeaderRow ? idx + 2 : idx + 1;
    const mapped = {};
    if (hasHeaderRow) {
      firstRowHeaders.forEach((field, colIdx) => {
        if (field && mapped[field] === void 0) {
          mapped[field] = cells[colIdx] ?? "";
        }
      });
    } else {
      mapped.term = cells[0] ?? "";
      mapped.translation = cells[1] ?? "";
      if (cells[2] !== void 0) mapped.exampleSentence = cells[2];
      if (cells[3] !== void 0) mapped.grammarNote = cells[3];
    }
    const card = normalizeRecord(mapped, language, `\u0421\u0442\u0440\u043E\u043A\u0430 ${lineNum}`, errors);
    if (card) {
      items.push(card);
    } else {
      invalidCount += 1;
    }
  });
  if (dataRows.length > MAX_IMPORT_ROWS) {
    errors.push(`\u041E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u043D\u044B \u043F\u0435\u0440\u0432\u044B\u0435 ${MAX_IMPORT_ROWS} \u0441\u0442\u0440\u043E\u043A (\u043B\u0438\u043C\u0438\u0442 \u043E\u0434\u043D\u043E\u0439 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438).`);
  }
  return { items, invalidCount, errors, totalRows: dataRows.length };
}
function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\r\n;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
function exportEntriesToCsv(entries) {
  const header = [
    "term",
    "translation",
    "kind",
    "language",
    "transcription",
    "exampleSentence",
    "grammarNote",
    "masteryLevel",
    "intervalDays",
    "easeFactor",
    "nextReviewAt"
  ].join(",");
  const lines = entries.map(
    (e) => [
      escapeCsvCell(e.term),
      escapeCsvCell(e.translation),
      escapeCsvCell(e.kind),
      escapeCsvCell(e.language),
      escapeCsvCell(e.transcription),
      escapeCsvCell(e.exampleSentence),
      escapeCsvCell(e.grammarNote),
      escapeCsvCell(e.masteryLevel),
      escapeCsvCell(e.intervalDays),
      escapeCsvCell(e.easeFactor),
      escapeCsvCell(e.nextReviewAt)
    ].join(",")
  );
  return `\uFEFF${[header, ...lines].join("\r\n")}\r
`;
}

// server/services/dictionaryService.ts
var VALID_CATALOG_LEVELS = /* @__PURE__ */ new Set(["A1", "A2", "B1", "B2", "C1"]);
var CATALOG_CACHE_TTL_MS = 5 * 60 * 1e3;
var fullCatalogCache = /* @__PURE__ */ new Map();
var pagedCatalogCache = /* @__PURE__ */ new Map();
function invalidateCatalogCache() {
  fullCatalogCache.clear();
  pagedCatalogCache.clear();
}
function ensureValidLanguage(lang) {
  if (!SUPPORTED_LANGUAGES.some((l) => l.code === lang)) {
    throw new ServiceError("\u0412\u044B\u0431\u0440\u0430\u043D \u043D\u0435\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043C\u044B\u0439 \u044F\u0437\u044B\u043A");
  }
  return lang;
}
var dictionaryService = {
  async getUserDictionary(userId, language, kind) {
    const validLang = language ? ensureValidLanguage(language) : void 0;
    const validKind = kind === "word" || kind === "grammar" ? kind : void 0;
    return dictionaryRepository.listByUser(userId, validLang, validKind);
  },
  async getCatalog(language) {
    const validLang = language ? ensureValidLanguage(language) : void 0;
    const cacheKey = validLang ?? "__all__";
    const cached = fullCatalogCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.items;
    }
    const items = await dictionaryRepository.listCatalog(validLang);
    const topics = Array.from(new Set(items.map((i) => i.topic || "\u041E\u0431\u0449\u0430\u044F \u043B\u0435\u043A\u0441\u0438\u043A\u0430"))).sort(
      (a, b) => a.localeCompare(b, "ru")
    );
    fullCatalogCache.set(cacheKey, {
      items,
      topics,
      expiresAt: Date.now() + CATALOG_CACHE_TTL_MS
    });
    return items;
  },
  async getCatalogPage(params) {
    const validLang = params.language ? ensureValidLanguage(params.language) : void 0;
    const validKind = params.kind === "word" || params.kind === "grammar" ? params.kind : void 0;
    let validLevel;
    if (params.level && params.level !== "all") {
      const upper = params.level.trim().toUpperCase();
      if (!VALID_CATALOG_LEVELS.has(upper)) {
        throw new ServiceError("\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0443\u0440\u043E\u0432\u0435\u043D\u044C \u043E\u0442 A1 \u0434\u043E C1");
      }
      validLevel = upper;
    }
    const topic = params.topic && params.topic !== "all" ? params.topic.trim() : void 0;
    const search = params.search?.trim() || void 0;
    const page = Math.max(1, Number.isInteger(params.page) ? Number(params.page) : 1);
    const pageSize = Math.max(
      1,
      Math.min(1600, Number.isInteger(params.limit) ? Number(params.limit) : 40)
    );
    const cacheKey = JSON.stringify({
      l: validLang ?? "",
      k: validKind ?? "",
      lv: validLevel ?? "",
      t: topic ?? "",
      q: search?.toLowerCase() ?? "",
      p: page,
      s: pageSize
    });
    const cached = pagedCatalogCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      const { expiresAt: _exp, ...payload } = cached;
      return payload;
    }
    const [pageData, topics] = await Promise.all([
      dictionaryRepository.listCatalogPaged({
        language: validLang,
        kind: validKind,
        level: validLevel,
        topic,
        search,
        page,
        pageSize
      }),
      dictionaryRepository.listCatalogTopics(validLang)
    ]);
    const totalPages = Math.max(1, Math.ceil(pageData.total / pageSize));
    const result = {
      items: pageData.items,
      total: pageData.total,
      page,
      pageSize,
      totalPages,
      topics
    };
    if (pagedCatalogCache.size > 200) {
      pagedCatalogCache.clear();
    }
    pagedCatalogCache.set(cacheKey, {
      ...result,
      expiresAt: Date.now() + CATALOG_CACHE_TTL_MS
    });
    return result;
  },
  async addDirectEntry(userId, payload) {
    const language = ensureValidLanguage(payload.language);
    const kind = payload.kind === "grammar" ? "grammar" : "word";
    const term = payload.term?.trim() ?? "";
    const translation = payload.translation?.trim() ?? "";
    if (term.length < 1 || term.length > 180) {
      throw new ServiceError("\u0421\u043B\u043E\u0432\u043E \u0438\u043B\u0438 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F \u043D\u0435 \u0434\u043E\u043B\u0436\u043D\u044B \u0431\u044B\u0442\u044C \u043F\u0443\u0441\u0442\u044B\u043C\u0438 (\u0434\u043E 180 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432)");
    }
    if (translation.length < 1 || translation.length > 240) {
      throw new ServiceError("\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043F\u0435\u0440\u0435\u0432\u043E\u0434 \u0438\u043B\u0438 \u043F\u043E\u044F\u0441\u043D\u0435\u043D\u0438\u0435 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u0438");
    }
    const duplicate = await dictionaryRepository.existsForUser(userId, language, term);
    if (duplicate) {
      throw new ServiceError("\u042D\u0442\u0430 \u0437\u0430\u043F\u0438\u0441\u044C \u0443\u0436\u0435 \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u0430 \u0432 \u0432\u0430\u0448 \u0441\u043B\u043E\u0432\u0430\u0440\u044C \u0434\u043B\u044F \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u043E\u0433\u043E \u044F\u0437\u044B\u043A\u0430", 409);
    }
    return dictionaryRepository.createEntry({
      userId,
      language,
      kind,
      term,
      translation,
      transcription: payload.transcription,
      exampleSentence: payload.exampleSentence,
      grammarNote: payload.grammarNote
    });
  },
  async addFromCatalog(userId, catalogId) {
    const item = await dictionaryRepository.findCatalogItemById(catalogId);
    if (!item) {
      throw new ServiceError("\u041F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u043D\u044B\u0439 \u0432\u0430\u0440\u0438\u0430\u043D\u0442 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D \u0432 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435", 404);
    }
    const duplicate = await dictionaryRepository.existsForUser(
      userId,
      item.language,
      item.term
    );
    if (duplicate) {
      throw new ServiceError("\u042D\u0442\u043E\u0442 \u0432\u0430\u0440\u0438\u0430\u043D\u0442 \u0443\u0436\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D \u0432 \u0432\u0430\u0448\u0435\u043C \u0441\u043B\u043E\u0432\u0430\u0440\u0435", 409);
    }
    return dictionaryRepository.createEntry({
      userId,
      language: item.language,
      kind: item.kind,
      term: item.term,
      translation: item.translation,
      transcription: item.transcription,
      exampleSentence: item.exampleSentence,
      grammarNote: item.grammarNote
    });
  },
  async addBatchFromCatalog(userId, payload) {
    const language = ensureValidLanguage(String(payload.language ?? "").trim());
    let kind;
    if (payload.kind && payload.kind !== "all") {
      if (payload.kind !== "word" && payload.kind !== "grammar") {
        throw new ServiceError("\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u0442\u0438\u043F \u0437\u0430\u043F\u0438\u0441\u0438 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430");
      }
      kind = payload.kind;
    }
    let level;
    if (payload.level && payload.level !== "all") {
      const normalizedLevel = String(payload.level).trim().toUpperCase();
      if (!VALID_CATALOG_LEVELS.has(normalizedLevel)) {
        throw new ServiceError("\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0443\u0440\u043E\u0432\u0435\u043D\u044C \u043E\u0442 A1 \u0434\u043E C1");
      }
      level = normalizedLevel;
    }
    const topic = payload.topic && payload.topic !== "all" ? String(payload.topic).trim() : void 0;
    const rawLimit = payload.limit !== void 0 ? Number(payload.limit) : 25;
    if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > 100) {
      throw new ServiceError("\u0420\u0430\u0437\u043C\u0435\u0440 \u043F\u043E\u0434\u0431\u043E\u0440\u043A\u0438 \u0434\u043E\u043B\u0436\u0435\u043D \u0431\u044B\u0442\u044C \u0446\u0435\u043B\u044B\u043C \u0447\u0438\u0441\u043B\u043E\u043C \u043E\u0442 1 \u0434\u043E 100");
    }
    const candidates = await dictionaryRepository.listCatalogFiltered({
      language,
      kind,
      level,
      topic
    });
    if (candidates.length === 0) {
      return { addedCount: 0, skippedCount: 0, remainingCount: 0 };
    }
    const existing = await dictionaryRepository.listByUser(userId, language);
    const existingTerms = new Set(existing.map((e) => e.term.trim().toLowerCase()));
    const unsaved = candidates.filter((c) => !existingTerms.has(c.term.trim().toLowerCase()));
    const skippedCount = candidates.length - unsaved.length;
    const batch = unsaved.slice(0, rawLimit);
    if (batch.length === 0) {
      return { addedCount: 0, skippedCount, remainingCount: 0 };
    }
    const result = await dictionaryRepository.insertEntriesBatch(userId, batch);
    return {
      addedCount: result.addedCount,
      skippedCount: skippedCount + result.skippedCount,
      remainingCount: Math.max(0, unsaved.length - result.addedCount)
    };
  },
  async updateEntry(userId, entryId, payload) {
    const existing = await dictionaryRepository.findByIdForUser(entryId, userId);
    if (!existing) {
      throw new ServiceError("\u0417\u0430\u043F\u0438\u0441\u044C \u0441\u043B\u043E\u0432\u0430\u0440\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430", 404);
    }
    const term = payload.term !== void 0 ? payload.term.trim() : existing.term;
    const translation = payload.translation !== void 0 ? payload.translation.trim() : existing.translation;
    const kind = payload.kind !== void 0 ? payload.kind === "grammar" ? "grammar" : "word" : existing.kind;
    if (term.length < 1 || term.length > 180) {
      throw new ServiceError("\u0421\u043B\u043E\u0432\u043E \u0438\u043B\u0438 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F \u043D\u0435 \u0434\u043E\u043B\u0436\u043D\u044B \u0431\u044B\u0442\u044C \u043F\u0443\u0441\u0442\u044B\u043C\u0438 (\u0434\u043E 180 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432)");
    }
    if (translation.length < 1 || translation.length > 240) {
      throw new ServiceError("\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043F\u0435\u0440\u0435\u0432\u043E\u0434 \u0438\u043B\u0438 \u043F\u043E\u044F\u0441\u043D\u0435\u043D\u0438\u0435 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u0438");
    }
    const duplicate = await dictionaryRepository.existsForUser(
      userId,
      existing.language,
      term,
      entryId
    );
    if (duplicate) {
      throw new ServiceError("\u0414\u0440\u0443\u0433\u0430\u044F \u0437\u0430\u043F\u0438\u0441\u044C \u0441 \u0442\u0430\u043A\u0438\u043C \u0442\u0435\u0440\u043C\u0438\u043D\u043E\u043C \u0443\u0436\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u044F\u0437\u044B\u043A\u0430", 409);
    }
    const updated = await dictionaryRepository.updateEntry(entryId, userId, {
      kind,
      term,
      translation,
      transcription: payload.transcription,
      exampleSentence: payload.exampleSentence,
      grammarNote: payload.grammarNote
    });
    if (!updated) {
      throw new ServiceError("\u0417\u0430\u043F\u0438\u0441\u044C \u0441\u043B\u043E\u0432\u0430\u0440\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430", 404);
    }
    return updated;
  },
  async deleteEntry(userId, entryId) {
    const removed = await dictionaryRepository.deleteEntry(entryId, userId);
    if (!removed) {
      throw new ServiceError("\u0417\u0430\u043F\u0438\u0441\u044C \u0441\u043B\u043E\u0432\u0430\u0440\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430", 404);
    }
  },
  async importEntriesFromData(userId, payload) {
    const language = ensureValidLanguage(String(payload.language ?? "").trim());
    const format = String(payload.format ?? "csv").trim().toLowerCase() === "json" ? "json" : "csv";
    const rawContent = String(payload.content ?? "");
    if (!rawContent.trim()) {
      throw new ServiceError("\u0421\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u0435 \u0444\u0430\u0439\u043B\u0430 \u0434\u043B\u044F \u0438\u043C\u043F\u043E\u0440\u0442\u0430 \u043D\u0435 \u0434\u043E\u043B\u0436\u043D\u043E \u0431\u044B\u0442\u044C \u043F\u0443\u0441\u0442\u044B\u043C");
    }
    const parsed = parseBulkImportContent(format, rawContent, language);
    if (parsed.items.length === 0) {
      return {
        addedCount: 0,
        skippedCount: 0,
        invalidCount: parsed.invalidCount,
        totalRows: parsed.totalRows,
        errors: parsed.errors.length > 0 ? parsed.errors : ["\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0442\u044C \u043D\u0438 \u043E\u0434\u043D\u043E\u0439 \u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u043E\u0439 \u0437\u0430\u043F\u0438\u0441\u0438"]
      };
    }
    const result = await dictionaryRepository.insertEntriesBatch(userId, parsed.items);
    return {
      addedCount: result.addedCount,
      skippedCount: result.skippedCount,
      invalidCount: parsed.invalidCount,
      totalRows: parsed.totalRows,
      errors: parsed.errors
    };
  },
  async exportUserDictionaryCsv(userId, language) {
    const validLang = language ? ensureValidLanguage(language) : void 0;
    const entries = await dictionaryRepository.listByUser(userId, validLang);
    return exportEntriesToCsv(entries);
  },
  async switchTargetLanguage(userId, language) {
    const validLang = ensureValidLanguage(language);
    const updated = await userRepository.updateProfile(userId, { targetLanguage: validLang });
    if (!updated) {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D", 404);
    }
    return updated;
  }
};

// server/services/adminService.ts
var VALID_LEVELS2 = /* @__PURE__ */ new Set(["A1", "A2", "B1", "B2", "C1"]);
function isValidLanguage2(code) {
  return SUPPORTED_LANGUAGES.some((l) => l.code === code);
}
function isValidLevel(level) {
  return VALID_LEVELS2.has(level);
}
function normalizeTopic(raw) {
  const cleaned = String(raw ?? "").trim();
  if (!cleaned) return "\u041E\u0431\u0449\u0430\u044F \u043B\u0435\u043A\u0441\u0438\u043A\u0430";
  if (cleaned.length > 80) {
    throw new ServiceError("\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0442\u0435\u043C\u044B \u043D\u0435 \u0434\u043E\u043B\u0436\u043D\u043E \u043F\u0440\u0435\u0432\u044B\u0448\u0430\u0442\u044C 80 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
  }
  return cleaned;
}
var adminService = {
  async getDashboardStats() {
    return statsRepository.getAdminStats();
  },
  async getUserDetail(targetUserId) {
    const record = await userRepository.findById(targetUserId);
    if (!record) {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D", 404);
    }
    const stats = await statsRepository.getUserStats(targetUserId);
    if (!stats) {
      throw new ServiceError("\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430", 404);
    }
    return {
      user: toPublicUser(record),
      stats
    };
  },
  async changeUserRole(actorUserId, targetUserId, role) {
    if (actorUserId === targetUserId) {
      throw new ServiceError("\u041D\u0435\u043B\u044C\u0437\u044F \u0438\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u0441\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u0443\u044E \u0440\u043E\u043B\u044C \u0430\u0434\u043C\u0438\u043D\u0438\u0441\u0442\u0440\u0430\u0442\u043E\u0440\u0430");
    }
    if (role !== "user" && role !== "admin") {
      throw new ServiceError("\u041D\u0435\u0434\u043E\u043F\u0443\u0441\u0442\u0438\u043C\u0430\u044F \u0440\u043E\u043B\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F");
    }
    const ok = await userRepository.setUserRole(targetUserId, role);
    if (!ok) {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D", 404);
    }
  },
  async toggleBlockUser(actorUserId, targetUserId, blocked) {
    if (actorUserId === targetUserId) {
      throw new ServiceError("\u041D\u0435\u043B\u044C\u0437\u044F \u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u0443\u044E \u0443\u0447\u0451\u0442\u043D\u0443\u044E \u0437\u0430\u043F\u0438\u0441\u044C");
    }
    const ok = await userRepository.setUserBlocked(targetUserId, blocked);
    if (!ok) {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D", 404);
    }
  },
  async deleteUser(actorUserId, targetUserId) {
    if (actorUserId === targetUserId) {
      throw new ServiceError("\u041D\u0435\u043B\u044C\u0437\u044F \u0443\u0434\u0430\u043B\u0438\u0442\u044C \u0441\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u0443\u044E \u0443\u0447\u0451\u0442\u043D\u0443\u044E \u0437\u0430\u043F\u0438\u0441\u044C");
    }
    const ok = await userRepository.deleteUser(targetUserId);
    if (!ok) {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D", 404);
    }
  },
  // --- CRUD кураторского каталога ---
  async listCatalog(language) {
    if (language && !isValidLanguage2(language)) {
      throw new ServiceError("\u041D\u0435\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043C\u044B\u0439 \u044F\u0437\u044B\u043A \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430");
    }
    return dictionaryRepository.listCatalog(language);
  },
  async createCatalogItem(payload) {
    const language = String(payload.language ?? "en").trim();
    const kind = String(payload.kind ?? "word").trim();
    const level = String(payload.level ?? "A1").trim().toUpperCase();
    const topic = normalizeTopic(payload.topic);
    const term = String(payload.term ?? "").trim();
    const translation = String(payload.translation ?? "").trim();
    const transcription = String(payload.transcription ?? "").trim();
    const exampleSentence = String(payload.exampleSentence ?? "").trim();
    const grammarNote = String(payload.grammarNote ?? "").trim();
    if (!isValidLanguage2(language)) {
      throw new ServiceError("\u041D\u0435\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043C\u044B\u0439 \u044F\u0437\u044B\u043A");
    }
    if (kind !== "word" && kind !== "grammar") {
      throw new ServiceError("\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0442\u0438\u043F: \u0441\u043B\u043E\u0432\u043E \u0438\u043B\u0438 \u0433\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430");
    }
    if (!isValidLevel(level)) {
      throw new ServiceError("\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0443\u0440\u043E\u0432\u0435\u043D\u044C \u043E\u0442 A1 \u0434\u043E C1");
    }
    if (!term || term.length > 160) {
      throw new ServiceError("\u0422\u0435\u0440\u043C\u0438\u043D \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043E\u0442 1 \u0434\u043E 160 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
    }
    if (!translation || translation.length > 220) {
      throw new ServiceError("\u041F\u0435\u0440\u0435\u0432\u043E\u0434 \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043E\u0442 1 \u0434\u043E 220 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
    }
    const exists = await dictionaryRepository.existsCatalogItem(language, term);
    if (exists) {
      throw new ServiceError("\u0422\u0430\u043A\u0430\u044F \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430 \u0443\u0436\u0435 \u0435\u0441\u0442\u044C \u0432 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435 \u0434\u043B\u044F \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u043E\u0433\u043E \u044F\u0437\u044B\u043A\u0430", 409);
    }
    const created = await dictionaryRepository.createCatalogItem({
      language,
      kind,
      level,
      topic,
      term,
      translation,
      transcription: transcription.slice(0, 120),
      exampleSentence: exampleSentence.slice(0, 320),
      grammarNote: grammarNote.slice(0, 260)
    });
    invalidateCatalogCache();
    return created;
  },
  async updateCatalogItem(catalogId, payload) {
    const existing = await dictionaryRepository.findCatalogItemById(catalogId);
    if (!existing) {
      throw new ServiceError("\u041A\u0430\u0440\u0442\u043E\u0447\u043A\u0430 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430", 404);
    }
    const nextLanguage = payload.language !== void 0 ? String(payload.language).trim() : existing.language;
    const nextKind = payload.kind !== void 0 ? String(payload.kind).trim() : existing.kind;
    const nextLevel = payload.level !== void 0 ? String(payload.level).trim().toUpperCase() : existing.level;
    const nextTopic = payload.topic !== void 0 ? normalizeTopic(payload.topic) : existing.topic;
    const nextTerm = payload.term !== void 0 ? String(payload.term).trim() : existing.term;
    const nextTranslation = payload.translation !== void 0 ? String(payload.translation).trim() : existing.translation;
    if (!isValidLanguage2(nextLanguage)) {
      throw new ServiceError("\u041D\u0435\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043C\u044B\u0439 \u044F\u0437\u044B\u043A");
    }
    if (nextKind !== "word" && nextKind !== "grammar") {
      throw new ServiceError("\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0442\u0438\u043F: \u0441\u043B\u043E\u0432\u043E \u0438\u043B\u0438 \u0433\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430");
    }
    if (!isValidLevel(nextLevel)) {
      throw new ServiceError("\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0443\u0440\u043E\u0432\u0435\u043D\u044C \u043E\u0442 A1 \u0434\u043E C1");
    }
    if (!nextTerm || nextTerm.length > 160) {
      throw new ServiceError("\u0422\u0435\u0440\u043C\u0438\u043D \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043E\u0442 1 \u0434\u043E 160 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
    }
    if (!nextTranslation || nextTranslation.length > 220) {
      throw new ServiceError("\u041F\u0435\u0440\u0435\u0432\u043E\u0434 \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043E\u0442 1 \u0434\u043E 220 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
    }
    const duplicate = await dictionaryRepository.existsCatalogItem(
      nextLanguage,
      nextTerm,
      catalogId
    );
    if (duplicate) {
      throw new ServiceError("\u0414\u0443\u0431\u043B\u0438\u043A\u0430\u0442 \u0442\u0435\u0440\u043C\u0438\u043D\u0430 \u0432 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435 \u0434\u043B\u044F \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u043E\u0433\u043E \u044F\u0437\u044B\u043A\u0430", 409);
    }
    const updated = await dictionaryRepository.updateCatalogItem(catalogId, {
      language: nextLanguage,
      kind: nextKind,
      level: nextLevel,
      topic: nextTopic,
      term: nextTerm,
      translation: nextTranslation,
      transcription: payload.transcription !== void 0 ? String(payload.transcription).trim().slice(0, 120) : void 0,
      exampleSentence: payload.exampleSentence !== void 0 ? String(payload.exampleSentence).trim().slice(0, 320) : void 0,
      grammarNote: payload.grammarNote !== void 0 ? String(payload.grammarNote).trim().slice(0, 260) : void 0
    });
    if (!updated) {
      throw new ServiceError("\u041A\u0430\u0440\u0442\u043E\u0447\u043A\u0430 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430", 404);
    }
    invalidateCatalogCache();
    return updated;
  },
  async deleteCatalogItem(catalogId) {
    const ok = await dictionaryRepository.deleteCatalogItem(catalogId);
    if (!ok) {
      throw new ServiceError("\u041A\u0430\u0440\u0442\u043E\u0447\u043A\u0430 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430", 404);
    }
    invalidateCatalogCache();
  },
  async importCatalogFromData(payload) {
    const language = String(payload.language ?? "en").trim();
    if (!isValidLanguage2(language)) {
      throw new ServiceError("\u041D\u0435\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043C\u044B\u0439 \u044F\u0437\u044B\u043A \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430");
    }
    const format = String(payload.format ?? "csv").trim().toLowerCase() === "json" ? "json" : "csv";
    const rawContent = String(payload.content ?? "");
    if (!rawContent.trim()) {
      throw new ServiceError("\u0421\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u0435 \u0444\u0430\u0439\u043B\u0430 \u0434\u043B\u044F \u0438\u043C\u043F\u043E\u0440\u0442\u0430 \u043D\u0435 \u0434\u043E\u043B\u0436\u043D\u043E \u0431\u044B\u0442\u044C \u043F\u0443\u0441\u0442\u044B\u043C");
    }
    const parsed = parseBulkImportContent(format, rawContent, language);
    if (parsed.items.length === 0) {
      return {
        addedCount: 0,
        skippedCount: 0,
        invalidCount: parsed.invalidCount,
        totalRows: parsed.totalRows,
        errors: parsed.errors.length > 0 ? parsed.errors : ["\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0442\u044C \u043D\u0438 \u043E\u0434\u043D\u043E\u0439 \u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u043E\u0439 \u0437\u0430\u043F\u0438\u0441\u0438"]
      };
    }
    const result = await dictionaryRepository.insertCatalogBatch(parsed.items);
    if (result.addedCount > 0) {
      invalidateCatalogCache();
    }
    return {
      addedCount: result.addedCount,
      skippedCount: result.skippedCount,
      invalidCount: parsed.invalidCount,
      totalRows: parsed.totalRows,
      errors: parsed.errors
    };
  }
};

// server/services/aiTutorService.ts
import { GoogleGenAI } from "@google/genai";

// server/dal/chatRepository.ts
function mapMsg(row) {
  return {
    id: row.id,
    userId: row.user_id,
    preset: row.preset,
    language: row.language,
    sender: row.sender,
    content: row.content,
    createdAt: row.created_at
  };
}
var chatRepository = {
  async listMessages(userId, preset, language) {
    const db = getDatabase();
    const rows = db.prepare(`
        SELECT * FROM ai_messages
        WHERE user_id = ? AND preset = ? AND language = ?
        ORDER BY id ASC
        LIMIT 60
      `).all(userId, preset, language);
    return rows.map(mapMsg);
  },
  async appendMessage(params) {
    const db = getDatabase();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const info = db.prepare(`
        INSERT INTO ai_messages (user_id, preset, language, sender, content, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(params.userId, params.preset, params.language, params.sender, params.content, now);
    const row = db.prepare("SELECT * FROM ai_messages WHERE id = ?").get(Number(info.lastInsertRowid));
    return mapMsg(row);
  },
  async clearHistory(userId, preset, language) {
    const db = getDatabase();
    db.prepare("DELETE FROM ai_messages WHERE user_id = ? AND preset = ? AND language = ?").run(
      userId,
      preset,
      language
    );
  }
};

// server/services/aiTutorService.ts
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new ServiceError(
      "\u0418\u0418-\u043F\u043E\u043C\u043E\u0449\u043D\u0438\u043A \u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u043E\u0437\u0436\u0435.",
      503
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } }
  });
}
async function generateAiText(ai, input, systemInstruction, logTag, fallbackErrMsg) {
  const primaryModel = process.env.GEMINI_MODEL?.trim() || "gemini-4-hydrogen";
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL?.trim() || "gemini-2.5-flash";
  const maxAttempts = 2;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: primaryModel,
        input,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        store: false
      });
      return interaction.output_text?.trim() ?? "";
    } catch (err) {
      const detail = err instanceof Error ? err.message : "\u041E\u0448\u0438\u0431\u043A\u0430 \u043E\u0431\u0440\u0430\u0449\u0435\u043D\u0438\u044F \u043A Gemini API";
      const isRateLimit = detail.includes("429") || detail.includes("RESOURCE_EXHAUSTED");
      if (isRateLimit && attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 2500));
        continue;
      }
      if (isRateLimit) {
        throw new ServiceError(
          "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u043C\u043D\u043E\u0433\u043E \u0437\u0430\u043F\u0440\u043E\u0441\u043E\u0432 \u043F\u043E\u0434\u0440\u044F\u0434. \u041F\u043E\u0434\u043E\u0436\u0434\u0438\u0442\u0435 \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0441\u0435\u043A\u0443\u043D\u0434 \u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435.",
          429
        );
      }
      const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
      const isVertexExpressKey = process.env.GOOGLE_GENAI_USE_VERTEXAI === "true" || apiKey.startsWith("AQ.");
      const isAuthFailure = !isVertexExpressKey && (detail.includes("401") || detail.includes("403") || detail.includes("API_KEY_INVALID") || detail.includes("PERMISSION_DENIED"));
      if (!isAuthFailure) {
        try {
          const fallbackClient = isVertexExpressKey ? new GoogleGenAI({
            apiKey,
            vertexai: true,
            httpOptions: { headers: { "User-Agent": "aistudio-build" } }
          }) : ai;
          const response = await fallbackClient.models.generateContent({
            model: fallbackModel,
            contents: input,
            config: {
              systemInstruction
            }
          });
          const fallbackText = response.text?.trim() ?? "";
          if (fallbackText) return fallbackText;
        } catch (fallbackErr) {
          const fbDetail = fallbackErr instanceof Error ? fallbackErr.message : "Fallback error";
          console.error(`[${logTag} fallback]`, fbDetail);
        }
      }
      console.error(`[${logTag}]`, detail);
      throw new ServiceError(fallbackErrMsg, 502);
    }
  }
  return "";
}
function buildSystemInstruction(preset, language, vocabularySample) {
  const langMeta = getLanguageMeta(language);
  const wordsBlock = vocabularySample.length > 0 ? vocabularySample.map((w) => `- ${w.term} (${w.kind === "grammar" ? "\u0433\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u043A\u0430" : "\u0441\u043B\u043E\u0432\u043E"}) \u2014 ${w.translation}`).join("\n") : "\u0421\u043B\u043E\u0432\u0430\u0440\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F \u043F\u043E\u043A\u0430 \u043F\u0443\u0441\u0442.";
  if (preset === "review") {
    return [
      `\u0422\u044B \u2014 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u0439 \u044F\u0437\u044B\u043A\u043E\u0432\u043E\u0439 \u0442\u0440\u0435\u043D\u0435\u0440-\u044D\u043A\u0437\u0430\u043C\u0435\u043D\u0430\u0442\u043E\u0440 \u043F\u043E \u044F\u0437\u044B\u043A\u0443: ${langMeta.nameRu} (${langMeta.nativeName}).`,
      `\u0420\u0435\u0436\u0438\u043C \u0440\u0430\u0431\u043E\u0442\u044B: \xAB\u041F\u041E\u0412\u0422\u041E\u0420\u0415\u041D\u0418\u0415\xBB (\u0430\u043A\u0442\u0438\u0432\u043D\u0430\u044F \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0430 \u043F\u0430\u043C\u044F\u0442\u0438 \u0438 \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0430 \u0437\u043D\u0430\u043D\u0438\u0439).`,
      `\u0421\u043B\u043E\u0432\u0430\u0440\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F \u0434\u043B\u044F \u043F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u044F:
${wordsBlock}`,
      `\u041F\u0440\u0430\u0432\u0438\u043B\u0430 \u043E\u0431\u0449\u0435\u043D\u0438\u044F:`,
      `1. \u041E\u0442\u0432\u0435\u0447\u0430\u0439 \u043D\u0430 \u0440\u0443\u0441\u0441\u043A\u043E\u043C \u044F\u0437\u044B\u043A\u0435, \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u044F \u043F\u0440\u0438\u043C\u0435\u0440\u044B \u0438 \u0437\u0430\u0434\u0430\u043D\u0438\u044F \u043D\u0430 \u0438\u0437\u0443\u0447\u0430\u0435\u043C\u043E\u043C \u044F\u0437\u044B\u043A\u0435 (${langMeta.nativeName}).`,
      `2. \u0412\u0435\u0434\u0438 \u0438\u043D\u0442\u0435\u0440\u0430\u043A\u0442\u0438\u0432\u043D\u0443\u044E \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0443: \u043F\u0440\u0435\u0434\u043B\u0430\u0433\u0430\u0439 \u043F\u0435\u0440\u0435\u0432\u0435\u0441\u0442\u0438 \u0441\u043B\u043E\u0432\u043E, \u0441\u043E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u043A\u043E\u0440\u043E\u0442\u043A\u0443\u044E \u0444\u0440\u0430\u0437\u0443 \u0438\u043B\u0438 \u0432\u044B\u0431\u0440\u0430\u0442\u044C \u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u0443\u044E \u0433\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0443\u044E \u0444\u043E\u0440\u043C\u0443 \u0438\u0437 \u0441\u043B\u043E\u0432\u0430\u0440\u044F \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F.`,
      `3. \u041E\u0446\u0435\u043D\u0438\u0432\u0430\u0439 \u043E\u0442\u0432\u0435\u0442 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F \u043A\u0440\u0430\u0442\u043A\u043E, \u0445\u0432\u0430\u043B\u0438 \u0437\u0430 \u0442\u043E\u0447\u043D\u043E\u0441\u0442\u044C, \u043F\u0440\u0438 \u043E\u0448\u0438\u0431\u043A\u0435 \u043C\u044F\u0433\u043A\u043E \u043E\u0431\u044A\u044F\u0441\u043D\u044F\u0439 \u043F\u0440\u0430\u0432\u0438\u043B\u043E \u0438 \u0441\u0440\u0430\u0437\u0443 \u0434\u0430\u0432\u0430\u0439 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0435 \u0437\u0430\u0434\u0430\u043D\u0438\u0435.`,
      `4. \u0414\u0435\u0440\u0436\u0438 \u043E\u0442\u0432\u0435\u0442\u044B \u043A\u043E\u043C\u043F\u0430\u043A\u0442\u043D\u044B\u043C\u0438 \u0438 \u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u043C\u0438 (3\u20136 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0439).`,
      `5. \u041A\u043E\u0433\u0434\u0430 \u043F\u0440\u0435\u0434\u043B\u0430\u0433\u0430\u0435\u0448\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044E \u0432\u044B\u0431\u0440\u0430\u0442\u044C \u043E\u0434\u0438\u043D \u0438\u0437 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u043E\u0432 \u043E\u0442\u0432\u0435\u0442\u0430 (\u043F\u0435\u0440\u0435\u0432\u043E\u0434, \u0444\u043E\u0440\u043C\u0443 \u0433\u043B\u0430\u0433\u043E\u043B\u0430, \u043F\u0440\u0435\u0434\u043B\u043E\u0433, \u043F\u0440\u043E\u043F\u0443\u0441\u043A \u0438\u043B\u0438 \u0432\u044B\u0431\u043E\u0440 \u0440\u0435\u0436\u0438\u043C\u0430), \u0432\u0441\u0435\u0433\u0434\u0430 \u0432\u044B\u0432\u043E\u0434\u0438 2\u20134 \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0445 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u0430 \u0412 \u041A\u041E\u041D\u0426\u0415 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F, \u043A\u0430\u0436\u0434\u044B\u0439 \u0441 \u043D\u043E\u0432\u043E\u0439 \u0441\u0442\u0440\u043E\u043A\u0438 \u0441\u0442\u0440\u043E\u0433\u043E \u0432 \u0444\u043E\u0440\u043C\u0430\u0442\u0435:`,
      `A) \u0432\u0430\u0440\u0438\u0430\u043D\u0442 1`,
      `B) \u0432\u0430\u0440\u0438\u0430\u043D\u0442 2`,
      `C) \u0432\u0430\u0440\u0438\u0430\u043D\u0442 3`,
      `D) \u0432\u0430\u0440\u0438\u0430\u043D\u0442 4`,
      `\u041D\u0435 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0439 \u0434\u043B\u0438\u043D\u043D\u044B\u0445 \u043F\u043E\u044F\u0441\u043D\u0435\u043D\u0438\u0439 \u043F\u043E\u0441\u043B\u0435 \u0441\u043F\u0438\u0441\u043A\u0430 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u043E\u0432.`
    ].join("\n");
  }
  return [
    `\u0422\u044B \u2014 \u043E\u043F\u044B\u0442\u043D\u044B\u0439 \u043F\u0440\u0435\u043F\u043E\u0434\u0430\u0432\u0430\u0442\u0435\u043B\u044C-\u043B\u0438\u043D\u0433\u0432\u0438\u0441\u0442 \u043F\u043E \u044F\u0437\u044B\u043A\u0443: ${langMeta.nameRu} (${langMeta.nativeName}).`,
    `\u0420\u0435\u0436\u0438\u043C \u0440\u0430\u0431\u043E\u0442\u044B: \xAB\u0418\u0417\u0423\u0427\u0415\u041D\u0418\u0415\xBB (\u0433\u043B\u0443\u0431\u043E\u043A\u043E\u0435 \u0438 \u043F\u043E\u043D\u044F\u0442\u043D\u043E\u0435 \u043E\u0431\u044A\u044F\u0441\u043D\u0435\u043D\u0438\u0435 \u043D\u043E\u0432\u043E\u0439 \u043B\u0435\u043A\u0441\u0438\u043A\u0438 \u0438 \u0433\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0445 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u0439).`,
    `\u0422\u0435\u043A\u0443\u0449\u0438\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0435 \u0441\u043B\u043E\u0432\u0430 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F:
${wordsBlock}`,
    `\u041F\u0440\u0430\u0432\u0438\u043B\u0430 \u043E\u0431\u0449\u0435\u043D\u0438\u044F:`,
    `1. \u041E\u0431\u044A\u044F\u0441\u043D\u044F\u0439 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B \u043D\u0430 \u0440\u0443\u0441\u0441\u043A\u043E\u043C \u044F\u0437\u044B\u043A\u0435 \u0447\u0451\u0442\u043A\u043E \u0438 \u0431\u0435\u0437 \u0432\u043E\u0434\u044B.`,
    `2. \u0414\u043B\u044F \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u043D\u043E\u0432\u043E\u0433\u043E \u0441\u043B\u043E\u0432\u0430 \u0438\u043B\u0438 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u0438 \u043F\u0440\u0438\u0432\u043E\u0434\u0438: \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435, \u043D\u044E\u0430\u043D\u0441\u044B \u0443\u043F\u043E\u0442\u0440\u0435\u0431\u043B\u0435\u043D\u0438\u044F, 2 \u0436\u0438\u0432\u044B\u0445 \u043F\u0440\u0438\u043C\u0435\u0440\u0430 \u043D\u0430 ${langMeta.nativeName} \u0441 \u043F\u0435\u0440\u0435\u0432\u043E\u0434\u043E\u043C \u0438 \u043C\u043D\u0435\u043C\u043E\u043D\u0438\u0447\u0435\u0441\u043A\u0443\u044E \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0443.`,
    `3. \u0415\u0441\u043B\u0438 \u0443\u043C\u0435\u0441\u0442\u043D\u043E, \u0441\u0432\u044F\u0437\u044B\u0432\u0430\u0439 \u043D\u043E\u0432\u044B\u0439 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B \u0441\u043E \u0441\u043B\u043E\u0432\u0430\u043C\u0438 \u0438\u0437 \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u0441\u043B\u043E\u0432\u0430\u0440\u044F \u0441\u0442\u0443\u0434\u0435\u043D\u0442\u0430.`,
    `4. \u0417\u0430\u0432\u0435\u0440\u0448\u0430\u0439 \u043E\u0431\u044A\u044F\u0441\u043D\u0435\u043D\u0438\u0435 \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u043C \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435\u043C \u0437\u0430\u043A\u0440\u0435\u043F\u0438\u0442\u044C \u0442\u0435\u043C\u0443 \u043D\u0430 \u043F\u0440\u0430\u043A\u0442\u0438\u043A\u0435.`,
    `5. \u0415\u0441\u043B\u0438 \u043F\u0440\u0435\u0434\u043B\u0430\u0433\u0430\u0435\u0448\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044E \u0432\u044B\u0431\u0440\u0430\u0442\u044C \u043E\u0434\u0438\u043D \u0438\u0437 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u043E\u0432 \u043E\u0442\u0432\u0435\u0442\u0430 (\u043C\u0438\u043D\u0438-\u0432\u043E\u043F\u0440\u043E\u0441, \u0442\u0435\u0441\u0442 \u0438\u043B\u0438 \u0432\u044B\u0431\u043E\u0440 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0433\u043E \u0448\u0430\u0433\u0430), \u043E\u0444\u043E\u0440\u043C\u043B\u044F\u0439 2\u20134 \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0445 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u0430 \u0412 \u041A\u041E\u041D\u0426\u0415 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0441 \u043D\u043E\u0432\u043E\u0439 \u0441\u0442\u0440\u043E\u043A\u0438 \u0441\u0442\u0440\u043E\u0433\u043E \u0432 \u0444\u043E\u0440\u043C\u0430\u0442\u0435 \xABA) ...\xBB, \xABB) ...\xBB, \xABC) ...\xBB, \xABD) ...\xBB \u0431\u0435\u0437 \u0434\u043B\u0438\u043D\u043D\u044B\u0445 \u043F\u043E\u044F\u0441\u043D\u0435\u043D\u0438\u0439 \u043F\u043E\u0441\u043B\u0435 \u043D\u0438\u0445.`
  ].join("\n");
}
var aiTutorService = {
  async getHistory(userId, preset, language) {
    const validPreset = preset === "review" ? "review" : "study";
    const validLang = SUPPORTED_LANGUAGES.some((l) => l.code === language) ? language : "en";
    return chatRepository.listMessages(userId, validPreset, validLang);
  },
  async clearHistory(userId, preset, language) {
    const validPreset = preset === "review" ? "review" : "study";
    const validLang = SUPPORTED_LANGUAGES.some((l) => l.code === language) ? language : "en";
    await chatRepository.clearHistory(userId, validPreset, validLang);
  },
  async sendMessage(params) {
    const validPreset = params.preset === "review" ? "review" : "study";
    const validLang = SUPPORTED_LANGUAGES.some((l) => l.code === params.language) ? params.language : "en";
    const text = params.message?.trim() ?? "";
    if (!text) {
      throw new ServiceError("\u0421\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435 \u043D\u0435 \u043C\u043E\u0436\u0435\u0442 \u0431\u044B\u0442\u044C \u043F\u0443\u0441\u0442\u044B\u043C");
    }
    if (text.length > 1500) {
      throw new ServiceError("\u0421\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0434\u043B\u0438\u043D\u043D\u043E\u0435 (\u043C\u0430\u043A\u0441\u0438\u043C\u0443\u043C 1500 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432)");
    }
    const ai = getAiClient();
    const userWords = await dictionaryRepository.listByUser(params.userId, validLang);
    const sample = userWords.slice(0, 15).map((w) => ({
      term: w.term,
      translation: w.translation,
      kind: w.kind
    }));
    const priorMessages = await chatRepository.listMessages(
      params.userId,
      validPreset,
      validLang
    );
    const historyContext = priorMessages.slice(-10).map((m) => `${m.sender === "user" ? "\u0421\u0442\u0443\u0434\u0435\u043D\u0442" : "\u041D\u0430\u0441\u0442\u0430\u0432\u043D\u0438\u043A"}: ${m.content}`).join("\n");
    const fullPrompt = historyContext ? `\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0438\u0439 \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442 \u0434\u0438\u0430\u043B\u043E\u0433\u0430:
${historyContext}

\u041D\u043E\u0432\u043E\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435 \u0441\u0442\u0443\u0434\u0435\u043D\u0442\u0430: ${text}` : text;
    const systemInstruction = buildSystemInstruction(validPreset, validLang, sample);
    const replyText = await generateAiText(
      ai,
      fullPrompt,
      systemInstruction,
      "aiTutorService.sendMessage",
      "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u043E\u0442\u0432\u0435\u0442. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437."
    );
    if (!replyText) {
      throw new ServiceError("\u0418\u0418-\u043F\u043E\u043C\u043E\u0449\u043D\u0438\u043A \u0432\u0435\u0440\u043D\u0443\u043B \u043F\u0443\u0441\u0442\u043E\u0439 \u043E\u0442\u0432\u0435\u0442. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u0435\u0440\u0435\u0444\u043E\u0440\u043C\u0443\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0437\u0430\u043F\u0440\u043E\u0441.", 502);
    }
    const userMessage = await chatRepository.appendMessage({
      userId: params.userId,
      preset: validPreset,
      language: validLang,
      sender: "user",
      content: text
    });
    const assistantMessage = await chatRepository.appendMessage({
      userId: params.userId,
      preset: validPreset,
      language: validLang,
      sender: "assistant",
      content: replyText
    });
    return { userMessage, assistantMessage };
  },
  async lookupWordCard(params) {
    const validLang = SUPPORTED_LANGUAGES.some((l) => l.code === params.language) ? params.language : "en";
    const langMeta = getLanguageMeta(validLang);
    const term = params.term?.trim() ?? "";
    if (!term || term.length > 160) {
      throw new ServiceError("\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u0441\u043B\u043E\u0432\u043E \u0438\u043B\u0438 \u0444\u0440\u0430\u0437\u0443 (\u043E\u0442 1 \u0434\u043E 160 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432)");
    }
    const ai = getAiClient();
    const systemInstruction = [
      `\u0422\u044B \u2014 \u043B\u0435\u043A\u0441\u0438\u043A\u043E\u0433\u0440\u0430\u0444 \u0434\u043B\u044F \u0441\u043B\u043E\u0432\u0430\u0440\u044F \u0438\u043D\u043E\u0441\u0442\u0440\u0430\u043D\u043D\u043E\u0433\u043E \u044F\u0437\u044B\u043A\u0430 (${langMeta.nameRu} / ${langMeta.nativeName} -> \u0440\u0443\u0441\u0441\u043A\u0438\u0439).`,
      `\u0412\u0435\u0440\u043D\u0438 \u0422\u041E\u041B\u042C\u041A\u041E \u0432\u0430\u043B\u0438\u0434\u043D\u044B\u0439 JSON-\u043E\u0431\u044A\u0435\u043A\u0442 \u0431\u0435\u0437 markdown-\u0431\u043B\u043E\u043A\u043E\u0432 \u0438 \u043F\u043E\u044F\u0441\u043D\u0435\u043D\u0438\u0439 \u0441\u043E \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u043C\u0438 \u043F\u043E\u043B\u044F\u043C\u0438:`,
      `{"translation":"\u043A\u0440\u0430\u0442\u043A\u0438\u0439 \u0442\u043E\u0447\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0432\u043E\u0434 \u043D\u0430 \u0440\u0443\u0441\u0441\u043A\u0438\u0439 (1-3 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F \u0447\u0435\u0440\u0435\u0437 \u0437\u0430\u043F\u044F\u0442\u0443\u044E)","transcription":"\u0444\u043E\u043D\u0435\u0442\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u0442\u0440\u0430\u043D\u0441\u043A\u0440\u0438\u043F\u0446\u0438\u044F \u0432 \u043A\u0432\u0430\u0434\u0440\u0430\u0442\u043D\u044B\u0445 \u0441\u043A\u043E\u0431\u043A\u0430\u0445 [ ... ]","exampleSentence":"\u043E\u0434\u043D\u043E \u0435\u0441\u0442\u0435\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u043D\u0430 ${langMeta.nativeName} \u0441 \u0442\u043E\u0447\u043D\u044B\u043C \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D\u0438\u0435\u043C \u0442\u0435\u0440\u043C\u0438\u043D\u0430","grammarNote":"\u043A\u043E\u0440\u043E\u0442\u043A\u0430\u044F \u0433\u0440\u0430\u043C\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u0438\u043B\u0438 \u0443\u043F\u043E\u0442\u0440\u0435\u0431\u0438\u0442\u0435\u043B\u044C\u043D\u0430\u044F \u0437\u0430\u043C\u0435\u0442\u043A\u0430 \u043D\u0430 \u0440\u0443\u0441\u0441\u043A\u043E\u043C (\u0434\u043E 120 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432)","kind":"word \u0438\u043B\u0438 grammar"}`
    ].join("\n");
    const rawText = await generateAiText(
      ai,
      `\u0417\u0430\u043F\u043E\u043B\u043D\u0438 \u0441\u043B\u043E\u0432\u0430\u0440\u043D\u0443\u044E \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0443 \u0434\u043B\u044F \u0442\u0435\u0440\u043C\u0438\u043D\u0430: "${term}"`,
      systemInstruction,
      "aiTutorService.lookupWordCard",
      "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u043F\u043E\u043B\u043D\u0438\u0442\u044C \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0443. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437."
    );
    const cleaned = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (!match) {
        throw new ServiceError("\u0418\u0418 \u0432\u0435\u0440\u043D\u0443\u043B \u043D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u0444\u043E\u0440\u043C\u0430\u0442 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437.", 502);
      }
      parsed = JSON.parse(match[0]);
    }
    const translation = String(parsed.translation ?? "").trim().slice(0, 220);
    if (!translation) {
      throw new ServiceError("\u0418\u0418 \u043D\u0435 \u0441\u043C\u043E\u0433 \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0438\u0442\u044C \u043F\u0435\u0440\u0435\u0432\u043E\u0434 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0442\u0435\u0440\u043C\u0438\u043D\u0430.", 502);
    }
    return {
      translation,
      transcription: String(parsed.transcription ?? "").trim().slice(0, 120),
      exampleSentence: String(parsed.exampleSentence ?? "").trim().slice(0, 320),
      grammarNote: String(parsed.grammarNote ?? "").trim().slice(0, 260),
      kind: parsed.kind === "grammar" ? "grammar" : "word"
    };
  }
};

// server/services/exerciseService.ts
var VALID_MODES = ["flashcards", "quiz", "typing", "grammar", "match", "cloze"];
var exerciseService = {
  async getPracticeDeck(userId, language) {
    const validLang = language && SUPPORTED_LANGUAGES.some((l) => l.code === language) ? language : void 0;
    const allEntries = await dictionaryRepository.listByUser(userId, validLang);
    const nowMs = Date.now();
    return [...allEntries].sort((a, b) => {
      const aDue = new Date(a.nextReviewAt).getTime() <= nowMs ? 0 : 1;
      const bDue = new Date(b.nextReviewAt).getTime() <= nowMs ? 0 : 1;
      if (aDue !== bDue) return aDue - bDue;
      if (a.masteryLevel !== b.masteryLevel) return a.masteryLevel - b.masteryLevel;
      return a.id - b.id;
    });
  },
  async completeSession(userId, params) {
    if (!SUPPORTED_LANGUAGES.some((l) => l.code === params.language)) {
      throw new ServiceError("\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u043A\u043E\u0434 \u044F\u0437\u044B\u043A\u0430");
    }
    if (!VALID_MODES.includes(params.mode)) {
      throw new ServiceError("\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0439 \u0440\u0435\u0436\u0438\u043C \u0443\u043F\u0440\u0430\u0436\u043D\u0435\u043D\u0438\u044F");
    }
    if (!Array.isArray(params.attempts) || params.attempts.length === 0) {
      throw new ServiceError("\u041D\u0435 \u043F\u0435\u0440\u0435\u0434\u0430\u043D\u044B \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u044F \u0443\u043F\u0440\u0430\u0436\u043D\u0435\u043D\u0438\u044F");
    }
    const mode = params.mode;
    const language = params.language;
    const updatedEntries = [];
    let correctCount = 0;
    const seenIds = /* @__PURE__ */ new Set();
    const uniqueAttempts = params.attempts.filter((attempt) => {
      const id = Number(attempt.entryId);
      if (!Number.isInteger(id) || id <= 0 || seenIds.has(id)) return false;
      seenIds.add(id);
      return true;
    });
    for (const attempt of uniqueAttempts) {
      const entry = await dictionaryRepository.findByIdForUser(attempt.entryId, userId);
      if (!entry) continue;
      if (attempt.correct) {
        correctCount += 1;
      }
      const clampedQuality = Math.max(0, Math.min(5, Math.round(Number(attempt.quality) || 0)));
      const sm2 = calculateSm2Review(
        {
          repetitions: entry.repetitions,
          intervalDays: entry.intervalDays,
          easeFactor: entry.easeFactor
        },
        clampedQuality
      );
      const updated = await dictionaryRepository.updateSm2State(entry.id, userId, sm2);
      if (updated) {
        updatedEntries.push(updated);
      }
    }
    const totalCount = Math.max(1, uniqueAttempts.length);
    const reward = calculateExerciseReward(
      correctCount,
      totalCount,
      Math.max(0, Number(params.maxCombo) || 0),
      mode
    );
    await statsRepository.recordSession({
      userId,
      language,
      mode,
      totalItems: totalCount,
      correctItems: correctCount,
      accuracy: reward.accuracy,
      xpEarned: reward.totalXp
    });
    await userRepository.addXpAndTouchStreak(userId, reward.totalXp);
    return {
      xpEarned: reward.totalXp,
      accuracy: reward.accuracy,
      comboBonusXp: reward.comboBonusXp,
      updatedEntries
    };
  },
  async getUserStatistics(userId) {
    const stats = await statsRepository.getUserStats(userId);
    if (!stats) {
      throw new ServiceError("\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430", 404);
    }
    return stats;
  }
};

// server/dal/socialRepository.ts
var socialRepository = {
  async listRelations(userId) {
    const db = getDatabase();
    const rows = db.prepare(`
        SELECT
          f.id as friendshipId,
          f.requester_id as requesterId,
          f.addressee_id as addresseeId,
          f.status as status,
          u.id as peerId,
          u.username as username,
          u.display_name as displayName,
          u.target_language as targetLanguage,
          u.xp as xp,
          u.streak_days as streakDays
        FROM friendships f
        JOIN users u ON u.id = CASE WHEN f.requester_id = ? THEN f.addressee_id ELSE f.requester_id END
        WHERE (f.requester_id = ? OR f.addressee_id = ?) AND f.status != 'declined'
        ORDER BY f.status ASC, u.xp DESC
      `).all(userId, userId, userId);
    return rows.map((r) => ({
      friendshipId: r.friendshipId,
      userId: r.peerId,
      username: r.username,
      displayName: r.displayName,
      targetLanguage: r.targetLanguage,
      xp: r.xp,
      streakDays: r.streakDays,
      status: r.status,
      direction: r.status === "accepted" ? "connected" : r.requesterId === userId ? "outgoing" : "incoming"
    }));
  },
  async findBetween(userA, userB) {
    const db = getDatabase();
    const row = db.prepare(`
        SELECT id, status FROM friendships
        WHERE (requester_id = ? AND addressee_id = ?)
           OR (requester_id = ? AND addressee_id = ?)
        LIMIT 1
      `).get(userA, userB, userB, userA);
    return row ?? null;
  },
  async createRequest(requesterId, addresseeId) {
    const db = getDatabase();
    const existing = await this.findBetween(requesterId, addresseeId);
    if (existing) {
      db.prepare("UPDATE friendships SET requester_id = ?, addressee_id = ?, status = 'pending', created_at = ? WHERE id = ?").run(
        requesterId,
        addresseeId,
        (/* @__PURE__ */ new Date()).toISOString(),
        existing.id
      );
      return existing.id;
    }
    const info = db.prepare(`
        INSERT INTO friendships (requester_id, addressee_id, status, created_at)
        VALUES (?, ?, 'pending', ?)
      `).run(requesterId, addresseeId, (/* @__PURE__ */ new Date()).toISOString());
    return Number(info.lastInsertRowid);
  },
  async respondRequest(friendshipId, currentUserId, status) {
    const db = getDatabase();
    const res = db.prepare("UPDATE friendships SET status = ? WHERE id = ? AND addressee_id = ? AND status = 'pending'").run(status, friendshipId, currentUserId);
    return Number(res.changes) > 0;
  },
  async removeRelation(friendshipId, currentUserId) {
    const db = getDatabase();
    const res = db.prepare("DELETE FROM friendships WHERE id = ? AND (requester_id = ? OR addressee_id = ?)").run(friendshipId, currentUserId, currentUserId);
    return Number(res.changes) > 0;
  }
};

// server/services/socialService.ts
var socialService = {
  async listFriendsAndRequests(userId) {
    return socialRepository.listRelations(userId);
  },
  async searchUsers(query, currentUserId) {
    return userRepository.searchLearners(query ?? "", currentUserId);
  },
  async sendFriendRequest(requesterId, targetUserId) {
    if (requesterId === targetUserId) {
      throw new ServiceError("\u041D\u0435\u043B\u044C\u0437\u044F \u0434\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0432 \u0434\u0440\u0443\u0437\u044C\u044F \u0441\u0430\u043C\u043E\u0433\u043E \u0441\u0435\u0431\u044F");
    }
    const target = await userRepository.findById(targetUserId);
    if (!target || target.isBlocked) {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D", 404);
    }
    const existing = await socialRepository.findBetween(requesterId, targetUserId);
    if (existing && existing.status === "accepted") {
      throw new ServiceError("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u0443\u0436\u0435 \u043D\u0430\u0445\u043E\u0434\u0438\u0442\u0441\u044F \u0432 \u0432\u0430\u0448\u0435\u043C \u0441\u043F\u0438\u0441\u043A\u0435 \u0434\u0440\u0443\u0437\u0435\u0439", 409);
    }
    if (existing && existing.status === "pending") {
      throw new ServiceError("\u0417\u0430\u044F\u0432\u043A\u0430 \u0432 \u0434\u0440\u0443\u0437\u044C\u044F \u0443\u0436\u0435 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0430 \u0438\u043B\u0438 \u043E\u0436\u0438\u0434\u0430\u0435\u0442 \u043E\u0442\u0432\u0435\u0442\u0430", 409);
    }
    await socialRepository.createRequest(requesterId, targetUserId);
  },
  async respondToRequest(friendshipId, currentUserId, accept) {
    const ok = await socialRepository.respondRequest(
      friendshipId,
      currentUserId,
      accept ? "accepted" : "declined"
    );
    if (!ok) {
      throw new ServiceError("\u0417\u0430\u044F\u0432\u043A\u0430 \u0432 \u0434\u0440\u0443\u0437\u044C\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430 \u0438\u043B\u0438 \u0443\u0436\u0435 \u043E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u043D\u0430", 404);
    }
  },
  async removeFriend(friendshipId, currentUserId) {
    const ok = await socialRepository.removeRelation(friendshipId, currentUserId);
    if (!ok) {
      throw new ServiceError("\u0421\u0432\u044F\u0437\u044C \u0441 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u0435\u043C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430", 404);
    }
  }
};

// server/routes/apiRouter.ts
function parsePositiveInt(value, label) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new ServiceError(`\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u0438\u0434\u0435\u043D\u0442\u0438\u0444\u0438\u043A\u0430\u0442\u043E\u0440: ${label}`);
  }
  return num;
}
function createApiRouter() {
  const router = express.Router();
  router.use(authenticateRequest);
  const handleAsync = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res)).catch(next);
  };
  router.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
  });
  router.get("/languages", (_req, res) => {
    res.json({ languages: SUPPORTED_LANGUAGES });
  });
  router.get(
    "/auth/bootstrap-status",
    handleAsync(async (_req, res) => {
      const status = await authService.getBootstrapStatus();
      res.json(status);
    })
  );
  router.post(
    "/auth/bootstrap-admin",
    handleAsync(async (req, res) => {
      const result = await authService.bootstrapFirstAdmin(req.body ?? {});
      setSessionCookie(req, res, result.token);
      res.status(201).json(result);
    })
  );
  router.post(
    "/auth/register",
    handleAsync(async (req, res) => {
      const result = await authService.registerUser(req.body ?? {});
      setSessionCookie(req, res, result.token);
      res.status(201).json(result);
    })
  );
  router.post(
    "/auth/login",
    handleAsync(async (req, res) => {
      const result = await authService.loginUser(req.body ?? {});
      setSessionCookie(req, res, result.token);
      res.json(result);
    })
  );
  router.post("/auth/logout", (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });
  router.get(
    "/auth/me",
    handleAsync(async (req, res) => {
      if (!req.user) {
        res.json({ user: null, token: null });
        return;
      }
      res.json({ user: req.user, token: req.authToken ?? null });
    })
  );
  router.post(
    "/auth/request-reset",
    handleAsync(async (req, res) => {
      const result = await authService.requestPasswordReset(String(req.body?.email ?? ""));
      res.json(result);
    })
  );
  router.post(
    "/auth/reset-password",
    handleAsync(async (req, res) => {
      await authService.resetPasswordWithCode({
        email: String(req.body?.email ?? ""),
        code: String(req.body?.code ?? ""),
        newPassword: String(req.body?.newPassword ?? "")
      });
      res.json({ ok: true });
    })
  );
  router.post(
    "/auth/send-verification",
    requireAuth,
    handleAsync(async (req, res) => {
      const result = await authService.sendEmailVerification(req.user.id);
      res.json(result);
    })
  );
  router.post(
    "/auth/verify-email",
    requireAuth,
    handleAsync(async (req, res) => {
      const user = await authService.verifyEmailWithCode(
        req.user.id,
        String(req.body?.code ?? "")
      );
      res.json({ user });
    })
  );
  router.patch(
    "/profile",
    requireAuth,
    handleAsync(async (req, res) => {
      const updated = await authService.updateProfile(req.user.id, req.body ?? {});
      res.json({ user: updated });
    })
  );
  router.patch(
    "/profile/password",
    requireAuth,
    handleAsync(async (req, res) => {
      await authService.changePassword(
        req.user.id,
        String(req.body?.currentPassword ?? ""),
        String(req.body?.newPassword ?? "")
      );
      res.json({ ok: true });
    })
  );
  router.put(
    "/language",
    requireAuth,
    handleAsync(async (req, res) => {
      const updated = await dictionaryService.switchTargetLanguage(
        req.user.id,
        String(req.body?.language ?? "")
      );
      res.json({ user: updated });
    })
  );
  router.get(
    "/catalog",
    requireAuth,
    handleAsync(async (req, res) => {
      const language = typeof req.query.language === "string" && req.query.language ? req.query.language : void 0;
      const hasPageParams = req.query.page !== void 0 || req.query.limit !== void 0 || req.query.level !== void 0 || req.query.topic !== void 0 || req.query.kind !== void 0 || req.query.search !== void 0;
      if (hasPageParams) {
        const page = req.query.page !== void 0 ? Number(req.query.page) : 1;
        const limit = req.query.limit !== void 0 ? Number(req.query.limit) : 40;
        const result = await dictionaryService.getCatalogPage({
          language,
          kind: typeof req.query.kind === "string" ? req.query.kind : void 0,
          level: typeof req.query.level === "string" ? req.query.level : void 0,
          topic: typeof req.query.topic === "string" ? req.query.topic : void 0,
          search: typeof req.query.search === "string" ? req.query.search : void 0,
          page: Number.isFinite(page) ? Math.floor(page) : 1,
          limit: Number.isFinite(limit) ? Math.floor(limit) : 40
        });
        res.json(result);
        return;
      }
      const items = await dictionaryService.getCatalog(language);
      res.json({
        items,
        total: items.length,
        page: 1,
        pageSize: items.length,
        totalPages: 1
      });
    })
  );
  router.get(
    "/dictionary",
    requireAuth,
    handleAsync(async (req, res) => {
      const language = typeof req.query.language === "string" && req.query.language ? req.query.language : void 0;
      const kind = typeof req.query.kind === "string" && req.query.kind ? req.query.kind : void 0;
      const entries = await dictionaryService.getUserDictionary(req.user.id, language, kind);
      res.json({ entries });
    })
  );
  router.post(
    "/dictionary",
    requireAuth,
    handleAsync(async (req, res) => {
      const entry = await dictionaryService.addDirectEntry(req.user.id, req.body ?? {});
      res.status(201).json({ entry });
    })
  );
  router.post(
    "/dictionary/from-catalog",
    requireAuth,
    handleAsync(async (req, res) => {
      const catalogId = parsePositiveInt(req.body?.catalogId, "\u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430");
      const entry = await dictionaryService.addFromCatalog(req.user.id, catalogId);
      res.status(201).json({ entry });
    })
  );
  router.post(
    "/dictionary/from-catalog/batch",
    requireAuth,
    handleAsync(async (req, res) => {
      const result = await dictionaryService.addBatchFromCatalog(req.user.id, {
        language: String(req.body?.language ?? ""),
        kind: typeof req.body?.kind === "string" ? req.body.kind : void 0,
        level: typeof req.body?.level === "string" ? req.body.level : void 0,
        topic: typeof req.body?.topic === "string" ? req.body.topic : void 0,
        limit: req.body?.limit !== void 0 ? Number(req.body.limit) : void 0
      });
      res.status(201).json(result);
    })
  );
  router.get(
    "/dictionary/export",
    requireAuth,
    handleAsync(async (req, res) => {
      const language = typeof req.query.language === "string" && req.query.language ? req.query.language : void 0;
      const csv = await dictionaryService.exportUserDictionaryCsv(req.user.id, language);
      const suffix = language ?? "all";
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="lexiforge-${suffix}.csv"`);
      res.send(csv);
    })
  );
  router.post(
    "/dictionary/import",
    requireAuth,
    handleAsync(async (req, res) => {
      const result = await dictionaryService.importEntriesFromData(req.user.id, {
        language: String(req.body?.language ?? req.user.targetLanguage),
        format: String(req.body?.format ?? "csv"),
        content: String(req.body?.content ?? "")
      });
      res.status(201).json(result);
    })
  );
  router.post(
    "/dictionary/lookup",
    requireAuth,
    handleAsync(async (req, res) => {
      const card = await aiTutorService.lookupWordCard({
        language: String(req.body?.language ?? req.user.targetLanguage),
        term: String(req.body?.term ?? "")
      });
      res.json({ card });
    })
  );
  router.patch(
    "/dictionary/:id",
    requireAuth,
    handleAsync(async (req, res) => {
      const entryId = parsePositiveInt(req.params.id, "\u0437\u0430\u043F\u0438\u0441\u044C \u0441\u043B\u043E\u0432\u0430\u0440\u044F");
      const entry = await dictionaryService.updateEntry(req.user.id, entryId, req.body ?? {});
      res.json({ entry });
    })
  );
  router.delete(
    "/dictionary/:id",
    requireAuth,
    handleAsync(async (req, res) => {
      const entryId = parsePositiveInt(req.params.id, "\u0437\u0430\u043F\u0438\u0441\u044C \u0441\u043B\u043E\u0432\u0430\u0440\u044F");
      await dictionaryService.deleteEntry(req.user.id, entryId);
      res.json({ ok: true });
    })
  );
  router.get(
    "/practice/deck",
    requireAuth,
    handleAsync(async (req, res) => {
      const language = typeof req.query.language === "string" && req.query.language ? req.query.language : void 0;
      const entries = await exerciseService.getPracticeDeck(req.user.id, language);
      res.json({ entries });
    })
  );
  router.post(
    "/practice/complete",
    requireAuth,
    handleAsync(async (req, res) => {
      const result = await exerciseService.completeSession(req.user.id, req.body ?? {});
      const freshUser = await authService.getPublicUserById(req.user.id);
      res.json({
        ...result,
        xp: freshUser?.xp ?? req.user.xp,
        streakDays: freshUser?.streakDays ?? req.user.streakDays
      });
    })
  );
  router.get(
    "/stats",
    requireAuth,
    handleAsync(async (req, res) => {
      const stats = await exerciseService.getUserStatistics(req.user.id);
      res.json({ stats });
    })
  );
  router.get(
    "/ai/history",
    requireAuth,
    handleAsync(async (req, res) => {
      const preset = typeof req.query.preset === "string" ? req.query.preset : "study";
      const language = typeof req.query.language === "string" ? req.query.language : req.user.targetLanguage;
      const messages = await aiTutorService.getHistory(req.user.id, preset, language);
      res.json({ messages });
    })
  );
  router.delete(
    "/ai/history",
    requireAuth,
    handleAsync(async (req, res) => {
      const preset = typeof req.query.preset === "string" ? req.query.preset : "study";
      const language = typeof req.query.language === "string" ? req.query.language : req.user.targetLanguage;
      await aiTutorService.clearHistory(req.user.id, preset, language);
      res.json({ ok: true });
    })
  );
  router.post(
    "/ai/chat",
    requireAuth,
    handleAsync(async (req, res) => {
      const result = await aiTutorService.sendMessage({
        userId: req.user.id,
        preset: String(req.body?.preset ?? "study"),
        language: String(req.body?.language ?? req.user.targetLanguage),
        message: String(req.body?.message ?? "")
      });
      res.json(result);
    })
  );
  router.get(
    "/friends",
    requireAuth,
    handleAsync(async (req, res) => {
      const relations = await socialService.listFriendsAndRequests(req.user.id);
      res.json({ relations });
    })
  );
  router.get(
    "/users/search",
    requireAuth,
    handleAsync(async (req, res) => {
      const query = typeof req.query.q === "string" ? req.query.q : "";
      const users = await socialService.searchUsers(query, req.user.id);
      res.json({ users });
    })
  );
  router.post(
    "/friends/request",
    requireAuth,
    handleAsync(async (req, res) => {
      const targetUserId = parsePositiveInt(req.body?.targetUserId, "\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C");
      await socialService.sendFriendRequest(req.user.id, targetUserId);
      res.status(201).json({ ok: true });
    })
  );
  router.post(
    "/friends/:id/respond",
    requireAuth,
    handleAsync(async (req, res) => {
      const friendshipId = parsePositiveInt(req.params.id, "\u0437\u0430\u044F\u0432\u043A\u0430 \u0432 \u0434\u0440\u0443\u0437\u044C\u044F");
      const accept = Boolean(req.body?.accept);
      await socialService.respondToRequest(friendshipId, req.user.id, accept);
      res.json({ ok: true });
    })
  );
  router.delete(
    "/friends/:id",
    requireAuth,
    handleAsync(async (req, res) => {
      const friendshipId = parsePositiveInt(req.params.id, "\u0441\u0432\u044F\u0437\u044C \u0434\u0440\u0443\u0436\u0431\u044B");
      await socialService.removeFriend(friendshipId, req.user.id);
      res.json({ ok: true });
    })
  );
  router.get(
    "/admin/dashboard",
    requireRole("admin"),
    handleAsync(async (_req, res) => {
      const stats = await adminService.getDashboardStats();
      res.json({ stats });
    })
  );
  router.get(
    "/admin/users/:id/detail",
    requireRole("admin"),
    handleAsync(async (req, res) => {
      const targetId = parsePositiveInt(req.params.id, "\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C");
      const detail = await adminService.getUserDetail(targetId);
      res.json({ detail });
    })
  );
  router.patch(
    "/admin/users/:id/role",
    requireRole("admin"),
    handleAsync(async (req, res) => {
      const targetId = parsePositiveInt(req.params.id, "\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C");
      await adminService.changeUserRole(req.user.id, targetId, String(req.body?.role ?? ""));
      res.json({ ok: true });
    })
  );
  router.patch(
    "/admin/users/:id/block",
    requireRole("admin"),
    handleAsync(async (req, res) => {
      const targetId = parsePositiveInt(req.params.id, "\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C");
      await adminService.toggleBlockUser(req.user.id, targetId, Boolean(req.body?.blocked));
      res.json({ ok: true });
    })
  );
  router.delete(
    "/admin/users/:id",
    requireRole("admin"),
    handleAsync(async (req, res) => {
      const targetId = parsePositiveInt(req.params.id, "\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C");
      await adminService.deleteUser(req.user.id, targetId);
      res.json({ ok: true });
    })
  );
  router.get(
    "/admin/catalog",
    requireRole("admin"),
    handleAsync(async (req, res) => {
      const language = typeof req.query.language === "string" && req.query.language ? req.query.language : void 0;
      const items = await adminService.listCatalog(language);
      res.json({ items });
    })
  );
  router.post(
    "/admin/catalog",
    requireRole("admin"),
    handleAsync(async (req, res) => {
      const item = await adminService.createCatalogItem(req.body ?? {});
      res.status(201).json({ item });
    })
  );
  router.post(
    "/admin/catalog/import",
    requireRole("admin"),
    handleAsync(async (req, res) => {
      const result = await adminService.importCatalogFromData({
        language: String(req.body?.language ?? "en"),
        format: String(req.body?.format ?? "csv"),
        content: String(req.body?.content ?? "")
      });
      res.status(201).json(result);
    })
  );
  router.patch(
    "/admin/catalog/:id",
    requireRole("admin"),
    handleAsync(async (req, res) => {
      const catalogId = parsePositiveInt(req.params.id, "\u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430");
      const item = await adminService.updateCatalogItem(catalogId, req.body ?? {});
      res.json({ item });
    })
  );
  router.delete(
    "/admin/catalog/:id",
    requireRole("admin"),
    handleAsync(async (req, res) => {
      const catalogId = parsePositiveInt(req.params.id, "\u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430");
      await adminService.deleteCatalogItem(catalogId);
      res.json({ ok: true });
    })
  );
  router.use((err, _req, res, _next) => {
    if (err instanceof ServiceError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    const msg = err instanceof Error ? err.message : "\u0412\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u044F\u044F \u043E\u0448\u0438\u0431\u043A\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0430";
    res.status(500).json({ error: msg });
  });
  return router;
}

// server/ws/collabServer.ts
import crypto4 from "node:crypto";
import { WebSocket, WebSocketServer } from "ws";
var rooms = /* @__PURE__ */ new Map();
function sanitizeQuestionForClient(q) {
  return {
    index: q.index,
    term: q.term,
    kind: q.kind,
    hint: q.hint,
    options: q.options
  };
}
function sanitizeRoomForClient(room) {
  return {
    roomCode: room.roomCode,
    language: room.language,
    hostUserId: room.hostUserId,
    status: room.status,
    currentQuestionIndex: room.currentQuestionIndex,
    totalQuestions: room.totalQuestions,
    questions: room.questions.map(sanitizeQuestionForClient),
    participants: room.participants
  };
}
function listOpenRoomsSummary() {
  return Array.from(rooms.values()).filter((r) => r.status !== "finished").map((r) => ({
    roomCode: r.roomCode,
    language: r.language,
    status: r.status,
    participantsCount: r.participants.length,
    hostName: r.participants.find((p) => p.userId === r.hostUserId)?.displayName || "\u0423\u0447\u0430\u0441\u0442\u043D\u0438\u043A"
  }));
}
async function generateRoomQuestions(userId, language) {
  const userWords = await dictionaryRepository.listByUser(userId, language);
  const catalog = await dictionaryRepository.listCatalog(language);
  const pool = [
    ...userWords.map((w) => ({
      term: w.term,
      translation: w.translation,
      kind: w.kind,
      hint: w.grammarNote || w.transcription || "\u0418\u0437 \u0432\u0430\u0448\u0435\u0433\u043E \u0441\u043B\u043E\u0432\u0430\u0440\u044F"
    })),
    ...catalog.map((c) => ({
      term: c.term,
      translation: c.translation,
      kind: c.kind,
      hint: c.grammarNote || c.transcription || `\u0423\u0440\u043E\u0432\u0435\u043D\u044C ${c.level}`
    }))
  ];
  const seen = /* @__PURE__ */ new Set();
  const uniquePool = pool.filter((item) => {
    const key = item.term.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  for (let i = uniquePool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [uniquePool[i], uniquePool[j]] = [uniquePool[j], uniquePool[i]];
  }
  const selected = uniquePool.slice(0, 5);
  const fallbackDistractors = ["\u0441\u0438\u0441\u0442\u0435\u043C\u0430", "\u0430\u043B\u0433\u043E\u0440\u0438\u0442\u043C", "\u043F\u0440\u0430\u043A\u0442\u0438\u043A\u0430", "\u0440\u0435\u0448\u0435\u043D\u0438\u0435", "\u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0430"];
  return selected.map((item, idx) => {
    const distractors = [];
    for (const candidate of uniquePool) {
      if (candidate.term !== item.term && candidate.translation !== item.translation && !distractors.includes(candidate.translation)) {
        distractors.push(candidate.translation);
      }
      if (distractors.length >= 3) break;
    }
    for (const fb of fallbackDistractors) {
      if (distractors.length >= 3) break;
      if (fb !== item.translation && !distractors.includes(fb)) {
        distractors.push(fb);
      }
    }
    const opts = [item.translation, ...distractors.slice(0, 3)];
    const shift = (idx + item.term.length) % opts.length;
    const rotated = [...opts.slice(shift), ...opts.slice(0, shift)];
    return {
      index: idx,
      term: item.term,
      kind: item.kind,
      hint: item.hint,
      options: rotated,
      correctAnswer: item.translation
    };
  });
}
function attachCollabWebSocket(server) {
  const wss = new WebSocketServer({ server, path: "/ws/collab" });
  const broadcastToRoom = (roomCode, payload) => {
    const data = JSON.stringify(payload);
    for (const client of wss.clients) {
      const sock = client;
      if (sock.readyState === WebSocket.OPEN && sock.roomCode === roomCode) {
        sock.send(data);
      }
    }
  };
  const broadcastLobbyList = () => {
    const data = JSON.stringify({ type: "lobby:list", rooms: listOpenRoomsSummary() });
    for (const client of wss.clients) {
      const sock = client;
      if (sock.readyState === WebSocket.OPEN && !sock.roomCode) {
        sock.send(data);
      }
    }
  };
  const parseSessionCookie = (cookieHeader) => {
    if (!cookieHeader) return "";
    for (const part of cookieHeader.split(";")) {
      const idx = part.indexOf("=");
      if (idx > 0 && part.slice(0, idx).trim() === "lexiforge_session") {
        try {
          return decodeURIComponent(part.slice(idx + 1).trim());
        } catch {
          return part.slice(idx + 1).trim();
        }
      }
    }
    return "";
  };
  const advanceRoundOrFinish = async (room) => {
    if (room.status !== "active" || room.participants.length === 0) return;
    if (room.answeredInCurrentRound.size < room.participants.length) return;
    if (room.currentQuestionIndex + 1 < room.totalQuestions) {
      room.currentQuestionIndex += 1;
      room.answeredInCurrentRound.clear();
    } else {
      room.status = "finished";
      for (const p of room.participants) {
        const correctItems = room.correctCounts.get(p.userId) ?? 0;
        const accuracy = room.totalQuestions > 0 ? Math.round(correctItems / room.totalQuestions * 100) : 0;
        await statsRepository.recordSession({
          userId: p.userId,
          language: room.language,
          mode: "quiz",
          totalItems: room.totalQuestions,
          correctItems,
          accuracy,
          xpEarned: p.score
        });
        if (p.score > 0) {
          await userRepository.addXpAndTouchStreak(p.userId, p.score);
        }
      }
      broadcastLobbyList();
    }
  };
  const removeParticipantFromRoom = async (roomCode, userId) => {
    const room = rooms.get(roomCode);
    if (!room) return;
    room.participants = room.participants.filter((p) => p.userId !== userId);
    room.answeredInCurrentRound.delete(userId);
    if (room.participants.length === 0) {
      rooms.delete(roomCode);
    } else {
      if (room.hostUserId === userId) {
        room.hostUserId = room.participants[0].userId;
      }
      if (room.status === "active") {
        await advanceRoundOrFinish(room);
      }
      broadcastToRoom(roomCode, { type: "room:state", room: sanitizeRoomForClient(room) });
    }
  };
  wss.on("connection", async (ws, req) => {
    try {
      const reqUrl = new URL(req.url ?? "/ws/collab", "http://localhost");
      const token = reqUrl.searchParams.get("token")?.trim() || parseSessionCookie(req.headers.cookie);
      const user = await authService.resolveAuthenticatedUser(token);
      if (!user) {
        ws.send(JSON.stringify({ type: "error", message: "\u041E\u0448\u0438\u0431\u043A\u0430 \u0432\u0445\u043E\u0434\u0430. \u041E\u0431\u043D\u043E\u0432\u0438\u0442\u0435 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443." }));
        ws.close();
        return;
      }
      ws.user = user;
      ws.send(JSON.stringify({ type: "lobby:list", rooms: listOpenRoomsSummary() }));
    } catch {
      ws.close();
      return;
    }
    const sendToUser = (targetUserId, payload) => {
      const data = JSON.stringify(payload);
      for (const client of wss.clients) {
        const sock = client;
        if (sock.readyState === WebSocket.OPEN && sock.user?.id === targetUserId) {
          sock.send(data);
        }
      }
    };
    ws.on("message", async (raw) => {
      if (!ws.user) return;
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }
      if (msg.type === "lobby:list") {
        ws.send(JSON.stringify({ type: "lobby:list", rooms: listOpenRoomsSummary() }));
        return;
      }
      if (msg.type === "room:create") {
        const lang = SUPPORTED_LANGUAGES.some((l) => l.code === msg.language) ? msg.language : ws.user.targetLanguage;
        const questions = await generateRoomQuestions(ws.user.id, lang);
        if (questions.length === 0) {
          ws.send(
            JSON.stringify({
              type: "error",
              message: "\u0414\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u044F\u0437\u044B\u043A\u0430 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 \u0441\u043B\u043E\u0432. \u0414\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u043C\u0438\u043D\u0438\u043C\u0443\u043C \u043E\u0434\u043D\u043E \u0441\u043B\u043E\u0432\u043E \u0432 \u043B\u0438\u0447\u043D\u044B\u0439 \u0441\u043B\u043E\u0432\u0430\u0440\u044C \u0438\u043B\u0438 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0430\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u0438\u0439."
            })
          );
          return;
        }
        if (ws.roomCode) {
          await removeParticipantFromRoom(ws.roomCode, ws.user.id);
          ws.roomCode = void 0;
        }
        for (const [existingCode, existingRoom] of rooms.entries()) {
          if (existingRoom.hostUserId === ws.user.id && existingRoom.status === "waiting") {
            rooms.delete(existingCode);
          }
        }
        const code = crypto4.randomBytes(3).toString("hex").toUpperCase();
        const newRoom = {
          roomCode: code,
          language: lang,
          hostUserId: ws.user.id,
          status: "waiting",
          currentQuestionIndex: 0,
          totalQuestions: questions.length,
          questions,
          participants: [
            {
              userId: ws.user.id,
              username: ws.user.username,
              displayName: ws.user.displayName,
              score: 0,
              answeredCount: 0,
              ready: true
            }
          ],
          answeredInCurrentRound: /* @__PURE__ */ new Set(),
          correctCounts: /* @__PURE__ */ new Map()
        };
        rooms.set(code, newRoom);
        ws.roomCode = code;
        ws.send(JSON.stringify({ type: "room:state", room: sanitizeRoomForClient(newRoom) }));
        broadcastLobbyList();
        return;
      }
      if (msg.type === "room:join") {
        const code = String(msg.roomCode ?? "").trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          ws.send(JSON.stringify({ type: "error", message: `\u041A\u043E\u043C\u043D\u0430\u0442\u0430 ${code} \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430` }));
          return;
        }
        if (room.status === "finished") {
          ws.send(
            JSON.stringify({
              type: "error",
              message: `\u041A\u043E\u043C\u043D\u0430\u0442\u0430 ${code} \u0443\u0436\u0435 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0430 \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0443`
            })
          );
          return;
        }
        if (ws.roomCode && ws.roomCode !== code) {
          await removeParticipantFromRoom(ws.roomCode, ws.user.id);
        }
        if (!room.participants.some((p) => p.userId === ws.user.id)) {
          room.participants.push({
            userId: ws.user.id,
            username: ws.user.username,
            displayName: ws.user.displayName,
            score: 0,
            answeredCount: 0,
            ready: true
          });
        }
        ws.roomCode = code;
        broadcastToRoom(code, { type: "room:state", room: sanitizeRoomForClient(room) });
        broadcastLobbyList();
        return;
      }
      if (msg.type === "room:start" && ws.roomCode) {
        const room = rooms.get(ws.roomCode);
        if (!room || room.hostUserId !== ws.user.id || room.status !== "waiting") return;
        room.status = "active";
        room.currentQuestionIndex = 0;
        room.answeredInCurrentRound.clear();
        room.correctCounts.clear();
        broadcastToRoom(room.roomCode, {
          type: "room:state",
          room: sanitizeRoomForClient(room)
        });
        broadcastLobbyList();
        return;
      }
      if (msg.type === "room:invite" && ws.roomCode) {
        const room = rooms.get(ws.roomCode);
        const targetUserId = Number(msg.targetUserId);
        if (!room || room.status === "finished" || !Number.isInteger(targetUserId) || targetUserId <= 0 || targetUserId === ws.user.id) {
          return;
        }
        const relation = await socialRepository.findBetween(ws.user.id, targetUserId);
        if (!relation || relation.status !== "accepted") {
          ws.send(
            JSON.stringify({
              type: "error",
              message: "\u041F\u0440\u0438\u0433\u043B\u0430\u0448\u0430\u0442\u044C \u0432 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u0443\u044E \u043A\u043E\u043C\u043D\u0430\u0442\u0443 \u043C\u043E\u0436\u043D\u043E \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u0435\u0439 \u0438\u0437 \u0441\u043F\u0438\u0441\u043A\u0430 \u0434\u0440\u0443\u0437\u0435\u0439."
            })
          );
          return;
        }
        sendToUser(targetUserId, {
          type: "room:invite",
          roomCode: room.roomCode,
          fromUserId: ws.user.id,
          fromName: ws.user.displayName,
          language: room.language
        });
        return;
      }
      if (msg.type === "room:rematch" && ws.roomCode) {
        const room = rooms.get(ws.roomCode);
        if (!room || room.hostUserId !== ws.user.id) return;
        const freshQuestions = await generateRoomQuestions(ws.user.id, room.language);
        if (freshQuestions.length === 0) {
          ws.send(
            JSON.stringify({
              type: "error",
              message: "\u041D\u0435\u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u043E \u0441\u043B\u043E\u0432 \u0434\u043B\u044F \u043D\u043E\u0432\u043E\u0433\u043E \u0440\u0430\u0443\u043D\u0434\u0430."
            })
          );
          return;
        }
        room.questions = freshQuestions;
        room.totalQuestions = freshQuestions.length;
        room.currentQuestionIndex = 0;
        room.status = "active";
        room.answeredInCurrentRound.clear();
        room.correctCounts.clear();
        for (const p of room.participants) {
          p.score = 0;
          p.answeredCount = 0;
        }
        broadcastToRoom(room.roomCode, {
          type: "room:state",
          room: sanitizeRoomForClient(room)
        });
        broadcastLobbyList();
        return;
      }
      if (msg.type === "room:answer" && ws.roomCode) {
        const room = rooms.get(ws.roomCode);
        if (!room || room.status !== "active") return;
        if (msg.questionIndex !== room.currentQuestionIndex) return;
        if (room.answeredInCurrentRound.has(ws.user.id)) return;
        const currentQ = room.questions[room.currentQuestionIndex];
        if (!currentQ) return;
        room.answeredInCurrentRound.add(ws.user.id);
        const participant = room.participants.find((p) => p.userId === ws.user.id);
        const correct = isAnswerCorrect(String(msg.answer ?? ""), currentQ.correctAnswer);
        if (participant) {
          participant.answeredCount += 1;
          if (correct) {
            participant.score += 20;
            room.correctCounts.set(
              ws.user.id,
              (room.correctCounts.get(ws.user.id) ?? 0) + 1
            );
          }
        }
        await advanceRoundOrFinish(room);
        broadcastToRoom(room.roomCode, {
          type: "room:state",
          room: sanitizeRoomForClient(room)
        });
        return;
      }
      if (msg.type === "room:leave" && ws.roomCode) {
        const code = ws.roomCode;
        ws.roomCode = void 0;
        await removeParticipantFromRoom(code, ws.user.id);
        broadcastLobbyList();
      }
    });
    ws.on("close", () => {
      if (ws.roomCode && ws.user) {
        const code = ws.roomCode;
        const uid = ws.user.id;
        void removeParticipantFromRoom(code, uid).then(() => broadcastLobbyList());
      }
    });
  });
}

// server.ts
async function bootstrapServer() {
  await initDatabase();
  const app = express2();
  app.set("trust proxy", true);
  app.use(express2.json({ limit: "10mb" }));
  app.use("/api", createApiRouter());
  const httpServer = http.createServer(app);
  attachCollabWebSocket(httpServer);
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path2.resolve(process.cwd(), "dist");
    app.use(express2.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path2.join(distDir, "index.html"));
    });
  }
  const port = Number(process.env.PORT) || 3e3;
  httpServer.listen(port, "0.0.0.0", () => {
    console.log(`LexiForge server listening on http://0.0.0.0:${port}`);
  });
}
bootstrapServer().catch((err) => {
  console.error("Fatal server startup error:", err);
  process.exit(1);
});
