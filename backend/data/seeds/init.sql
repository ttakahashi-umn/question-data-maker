-- ============================================
-- サンプルデータ投入
-- 元ドキュメント: doc/erd/00_sample_data.md
-- 注意: Flyway マイグレーション実行後に実行すること
-- ============================================

-- 出版社マスタ（m_unit の FK 参照用）
INSERT INTO [$(DB_SCHEMA)].m_publish_company (publish_company_code, publish_company_short_code, publish_company_name, publish_company_name_kana, deleted_flag, create_id, update_id)
VALUES ('104', 'BN', N'ベネッセ', N'べねっせ', 0, 'system', 'system');

-- 学年マスタ (m_grade)
INSERT INTO [$(DB_SCHEMA)].m_grade (grade_id, school_category, grade, deleted_flag, create_id, update_id) VALUES
('E1', 'elementarySchool', 1, 0, 'system', 'system'),
('E2', 'elementarySchool', 2, 0, 'system', 'system'),
('E3', 'elementarySchool', 3, 0, 'system', 'system'),
('E4', 'elementarySchool', 4, 0, 'system', 'system'),
('E5', 'elementarySchool', 5, 0, 'system', 'system'),
('E6', 'elementarySchool', 6, 0, 'system', 'system'),
('J1', 'juniorHighSchool', 1, 0, 'system', 'system'),
('J2', 'juniorHighSchool', 2, 0, 'system', 'system'),
('J3', 'juniorHighSchool', 3, 0, 'system', 'system');

-- 教科マスタ (m_subject)
INSERT INTO [$(DB_SCHEMA)].m_subject (subject_code, subject_short_code, sort_number, subject_name, subject_name_kana, subject_curriculum_flag, newspaper_company_flag, deleted_flag, create_id, update_id) VALUES
('11000', 'J', 1, N'国語', N'こくご', 1, 0, 0, 'system', 'system'),
('12000', 'M', 2, N'算数', N'さんすう', 1, 0, 0, 'system', 'system'),
('12001', 'A', 3, N'数学', N'すうがく', 1, 0, 0, 'system', 'system'),
('13000', 'E', 4, N'英語', N'えいご', 1, 0, 0, 'system', 'system'),
('14000', 'S', 5, N'社会', N'しゃかい', 1, 0, 0, 'system', 'system'),
('14001', 'G', 7, N'社会地理', N'しゃかいちり', 1, 0, 0, 'system', 'system'),
('14002', 'H', 8, N'社会歴史', N'しゃかいれきし', 1, 0, 0, 'system', 'system'),
('14003', 'C', 9, N'社会公民', N'しゃかいこうみん', 1, 0, 0, 'system', 'system'),
('15000', 'R', 6, N'理科', N'りか', 1, 0, 0, 'system', 'system'),
('18010', 'H', 10, N'音楽', N'おんがく', 1, 0, 0, 'system', 'system'),
('18020', 'T', 11, N'技術', N'ぎじゅつ', 1, 0, 0, 'system', 'system'),
('18030', 'F', 12, N'家庭', N'かてい', 1, 0, 0, 'system', 'system'),
('18040', 'V', 13, N'道徳', N'どうとく', 1, 0, 0, 'system', 'system'),
('18050', 'I', 14, N'総合', N'そうごう', 1, 0, 0, 'system', 'system'),
('18060', 'P', 15, N'体育', N'たいいく', 1, 0, 0, 'system', 'system'),
('18070', 'D', 16, N'図工', N'ずこう', 1, 0, 0, 'system', 'system'),
('18071', 'B', 17, N'美術', N'びじゅつ', 1, 0, 0, 'system', 'system'),
('18080', 'L', 18, N'生活', N'せいかつ', 1, 0, 0, 'system', 'system'),
('19000', 'O', 19, N'その他', N'そのた', 1, 0, 0, 'system', 'system'),
('29998', 'Y', 20, N'テストテストテ教科', N'てすとてすとてきょうか', 1, 0, 0, 'system', 'system'),
('29999', 'Z', 21, N'テストテスト教科', N'てすとてすときょうか', 1, 0, 0, 'system', 'system');

-- 単元マスタ (m_unit) — 全学年・全教科対応
-- Grade mapping: E1=1, E2=2, E3=3, E4=4, E5=5, E6=6, J1=7, J2=8, J3=9

-- ============================================================
-- 国語 (11000) — E1-E6, J1-J3
-- ============================================================
-- E1 国語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('J1JA012500', '104', 'E1', '11000', N'ことばのきまり', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J1JA022500', '104', 'E1', '11000', N'ものがたりを読もう', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J1JA032500', '104', 'E1', '11000', N'せつめい文を読もう', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J1JA042500', '104', 'E1', '11000', N'かんじのれんしゅう', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J1JA052500', '104', 'E1', '11000', N'ぶんをつくろう', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E2 国語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('J2JA012500', '104', 'E2', '11000', N'ことばのやくそく', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J2JA022500', '104', 'E2', '11000', N'おはなしを読もう', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J2JA032500', '104', 'E2', '11000', N'せつめい文をよもう', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J2JA042500', '104', 'E2', '11000', N'かん字のまとめ', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J2JA052500', '104', 'E2', '11000', N'日きをかこう', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E3 国語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('J3JA012500', '104', 'E3', '11000', N'言葉のきまり', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J3JA022500', '104', 'E3', '11000', N'物語を読もう', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J3JA032500', '104', 'E3', '11000', N'説明文を読もう', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J3JA042500', '104', 'E3', '11000', N'漢字の練習', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J3JA052500', '104', 'E3', '11000', N'文章を書こう', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E4 国語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('J4JA012500', '104', 'E4', '11000', N'言葉のきまりと使い方', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J4JA022500', '104', 'E4', '11000', N'物語文の読解', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J4JA032500', '104', 'E4', '11000', N'説明文の読解', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J4JA042500', '104', 'E4', '11000', N'漢字と語句', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J4JA052500', '104', 'E4', '11000', N'作文の練習', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E5 国語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('J5JA012500', '104', 'E5', '11000', N'文法と言葉の働き', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J5JA022500', '104', 'E5', '11000', N'物語文の読み取り', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J5JA032500', '104', 'E5', '11000', N'説明文の読み取り', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J5JA042500', '104', 'E5', '11000', N'漢字・熟語', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J5JA052500', '104', 'E5', '11000', N'意見文を書こう', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E6 国語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('J6JA012500', '104', 'E6', '11000', N'文法のまとめ', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J6JA022500', '104', 'E6', '11000', N'文学作品の読解', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J6JA032500', '104', 'E6', '11000', N'論説文の読解', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J6JA042500', '104', 'E6', '11000', N'漢字・語彙のまとめ', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J6JA052500', '104', 'E6', '11000', N'表現力を高めよう', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J1 国語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('J7JA012500', '104', 'J1', '11000', N'文法の基礎', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J7JA022500', '104', 'J1', '11000', N'小説の読解', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J7JA032500', '104', 'J1', '11000', N'説明文の読解', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J7JA042500', '104', 'J1', '11000', N'漢字・語彙', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J7JA052500', '104', 'J1', '11000', N'作文・表現', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J2 国語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('J8JA012500', '104', 'J2', '11000', N'用言の活用', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J8JA022500', '104', 'J2', '11000', N'随筆・小説の読解', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J8JA032500', '104', 'J2', '11000', N'論説文の読解', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J8JA042500', '104', 'J2', '11000', N'漢字・熟語の構成', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J8JA052500', '104', 'J2', '11000', N'意見文・批評文', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J3 国語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('J9JA012500', '104', 'J3', '11000', N'文法の総まとめ', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J9JA022500', '104', 'J3', '11000', N'文学的文章の読解', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J9JA032500', '104', 'J3', '11000', N'論理的文章の読解', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J9JA042500', '104', 'J3', '11000', N'漢字・語彙の総復習', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('J9JA052500', '104', 'J3', '11000', N'小論文・表現', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- ============================================================
-- 算数 (12000) — E1-E6 only
-- ============================================================
-- E1 算数
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('M1MA012500', '104', 'E1', '12000', N'なかまづくりとかず', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M1MA022500', '104', 'E1', '12000', N'たしざん', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M1MA032500', '104', 'E1', '12000', N'ひきざん', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M1MA042500', '104', 'E1', '12000', N'かたちあそび', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M1MA052500', '104', 'E1', '12000', N'ながさくらべ', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E2 算数
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('M2MA012500', '104', 'E2', '12000', N'たし算のひっ算', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M2MA022500', '104', 'E2', '12000', N'ひき算のひっ算', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M2MA032500', '104', 'E2', '12000', N'かけ算', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M2MA042500', '104', 'E2', '12000', N'長さとかさ', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M2MA052500', '104', 'E2', '12000', N'三角形と四角形', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E3 算数
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('M3MA012500', '104', 'E3', '12000', N'わり算', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M3MA022500', '104', 'E3', '12000', N'大きい数のかけ算', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M3MA032500', '104', 'E3', '12000', N'円と球', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M3MA042500', '104', 'E3', '12000', N'時こくと時間', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M3MA052500', '104', 'E3', '12000', N'小数と分数', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E4 算数
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('M4MA012500', '104', 'E4', '12000', N'大きい数のしくみ', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M4MA022500', '104', 'E4', '12000', N'わり算の筆算', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M4MA032500', '104', 'E4', '12000', N'面積', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M4MA042500', '104', 'E4', '12000', N'小数のかけ算・わり算', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M4MA052500', '104', 'E4', '12000', N'角の大きさ', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E5 算数
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('M5MA012500', '104', 'E5', '12000', N'整数と小数', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M5MA022500', '104', 'E5', '12000', N'分数のたし算・ひき算', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M5MA032500', '104', 'E5', '12000', N'図形の面積', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M5MA042500', '104', 'E5', '12000', N'割合', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M5MA052500', '104', 'E5', '12000', N'体積', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E6 算数
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('M6MA012500', '104', 'E6', '12000', N'分数のかけ算・わり算', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M6MA022500', '104', 'E6', '12000', N'比と比の値', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M6MA032500', '104', 'E6', '12000', N'円の面積', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M6MA042500', '104', 'E6', '12000', N'比例と反比例', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('M6MA052500', '104', 'E6', '12000', N'資料の調べ方', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- ============================================================
-- 数学 (12001) — J1-J3 only
-- ============================================================
-- J1 数学
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('A7DN012500', '104', 'J1', '12001', N'数の見方/正の数，負の数', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('A7DN022500', '104', 'J1', '12001', N'加法，減法', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('A7DN032500', '104', 'J1', '12001', N'乗法，除法', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('A7DN042500', '104', 'J1', '12001', N'正の数，負の数の利用', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('A7DN052500', '104', 'J1', '12001', N'文字と式', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J2 数学
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('A8DN012500', '104', 'J2', '12001', N'式の計算', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('A8DN022500', '104', 'J2', '12001', N'連立方程式', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('A8DN032500', '104', 'J2', '12001', N'一次関数', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('A8DN042500', '104', 'J2', '12001', N'図形の性質と証明', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('A8DN052500', '104', 'J2', '12001', N'確率', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J3 数学
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('A9DN012500', '104', 'J3', '12001', N'式の展開と因数分解', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('A9DN022500', '104', 'J3', '12001', N'平方根', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('A9DN032500', '104', 'J3', '12001', N'二次方程式', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('A9DN042500', '104', 'J3', '12001', N'関数 y=ax²', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('A9DN052500', '104', 'J3', '12001', N'相似と円', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- ============================================================
-- 英語 (13000) — E5-E6, J1-J3
-- ============================================================
-- E5 英語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('E5EN012500', '104', 'E5', '13000', N'アルファベットと自己紹介', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E5EN022500', '104', 'E5', '13000', N'好きなものを伝えよう', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E5EN032500', '104', 'E5', '13000', N'一日の生活を紹介しよう', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E5EN042500', '104', 'E5', '13000', N'道案内をしよう', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E5EN052500', '104', 'E5', '13000', N'あこがれの人を紹介しよう', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E6 英語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('E6EN012500', '104', 'E6', '13000', N'自分のことを伝えよう', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E6EN022500', '104', 'E6', '13000', N'日本の文化を紹介しよう', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E6EN032500', '104', 'E6', '13000', N'思い出を伝えよう', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E6EN042500', '104', 'E6', '13000', N'将来の夢を語ろう', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E6EN052500', '104', 'E6', '13000', N'中学校へ向けて', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J1 英語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('E7EN012500', '104', 'J1', '13000', N'be動詞', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E7EN022500', '104', 'J1', '13000', N'一般動詞', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E7EN032500', '104', 'J1', '13000', N'名詞・代名詞', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E7EN042500', '104', 'J1', '13000', N'疑問文・否定文', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E7EN052500', '104', 'J1', '13000', N'現在進行形', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J2 英語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('E8EN012500', '104', 'J2', '13000', N'過去形', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E8EN022500', '104', 'J2', '13000', N'未来の表現', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E8EN032500', '104', 'J2', '13000', N'不定詞・動名詞', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E8EN042500', '104', 'J2', '13000', N'比較表現', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E8EN052500', '104', 'J2', '13000', N'接続詞・前置詞', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J3 英語
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('E9EN012500', '104', 'J3', '13000', N'受動態', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E9EN022500', '104', 'J3', '13000', N'現在完了形', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E9EN032500', '104', 'J3', '13000', N'関係代名詞', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E9EN042500', '104', 'J3', '13000', N'仮定法', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('E9EN052500', '104', 'J3', '13000', N'長文読解', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- ============================================================
-- 社会 (14000) — E3-E6, J1-J3
-- ============================================================
-- E3 社会
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('S3SH012500', '104', 'E3', '14000', N'わたしたちのまち', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S3SH022500', '104', 'E3', '14000', N'くらしとしごと', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S3SH032500', '104', 'E3', '14000', N'むかしのくらし', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S3SH042500', '104', 'E3', '14000', N'安全なくらし', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S3SH052500', '104', 'E3', '14000', N'地いきの人びと', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E4 社会
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('S4SH012500', '104', 'E4', '14000', N'都道府県を調べよう', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S4SH022500', '104', 'E4', '14000', N'水はどこから', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S4SH032500', '104', 'E4', '14000', N'ごみのゆくえ', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S4SH042500', '104', 'E4', '14000', N'自然災害にそなえて', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S4SH052500', '104', 'E4', '14000', N'郷土の発展に尽くした人', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E5 社会
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('S5SH012500', '104', 'E5', '14000', N'日本の国土と気候', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S5SH022500', '104', 'E5', '14000', N'農業のさかんな地域', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S5SH032500', '104', 'E5', '14000', N'水産業のさかんな地域', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S5SH042500', '104', 'E5', '14000', N'工業のさかんな地域', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S5SH052500', '104', 'E5', '14000', N'情報と社会', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E6 社会
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('S6SH012500', '104', 'E6', '14000', N'日本の歴史（古代）', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S6SH022500', '104', 'E6', '14000', N'日本の歴史（中世・近世）', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S6SH032500', '104', 'E6', '14000', N'日本の歴史（近代）', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S6SH042500', '104', 'E6', '14000', N'政治のしくみ', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S6SH052500', '104', 'E6', '14000', N'世界の中の日本', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J1 社会
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('S7SH012500', '104', 'J1', '14000', N'世界の地域構成', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S7SH022500', '104', 'J1', '14000', N'日本の地域構成', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S7SH032500', '104', 'J1', '14000', N'世界の諸地域', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S7SH042500', '104', 'J1', '14000', N'古代文明と日本', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S7SH052500', '104', 'J1', '14000', N'中世の日本', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J2 社会
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('S8SH012500', '104', 'J2', '14000', N'日本の諸地域', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S8SH022500', '104', 'J2', '14000', N'近世の日本', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S8SH032500', '104', 'J2', '14000', N'近代の日本と世界', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S8SH042500', '104', 'J2', '14000', N'身近な地域の調査', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S8SH052500', '104', 'J2', '14000', N'開国と明治維新', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J3 社会
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('S9SH012500', '104', 'J3', '14000', N'現代の民主政治', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S9SH022500', '104', 'J3', '14000', N'日本国憲法と人権', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S9SH032500', '104', 'J3', '14000', N'経済のしくみ', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S9SH042500', '104', 'J3', '14000', N'国際社会と日本', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('S9SH052500', '104', 'J3', '14000', N'地球規模の課題', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- ============================================================
-- 理科 (15000) — E3-E6, J1-J3
-- ============================================================
-- E3 理科
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('R3RI012500', '104', 'E3', '15000', N'しぜんのかんさつ', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R3RI022500', '104', 'E3', '15000', N'ものの重さ', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R3RI032500', '104', 'E3', '15000', N'じしゃくのふしぎ', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R3RI042500', '104', 'E3', '15000', N'風やゴムのはたらき', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R3RI052500', '104', 'E3', '15000', N'こん虫のかんさつ', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E4 理科
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('R4RI012500', '104', 'E4', '15000', N'天気と気温', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R4RI022500', '104', 'E4', '15000', N'電気のはたらき', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R4RI032500', '104', 'E4', '15000', N'ものの温度と体積', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R4RI042500', '104', 'E4', '15000', N'星と月の動き', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R4RI052500', '104', 'E4', '15000', N'人の体のつくり', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E5 理科
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('R5RI012500', '104', 'E5', '15000', N'天気の変化', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R5RI022500', '104', 'E5', '15000', N'植物の発芽と成長', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R5RI032500', '104', 'E5', '15000', N'ふりこの運動', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R5RI042500', '104', 'E5', '15000', N'もののとけ方', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R5RI052500', '104', 'E5', '15000', N'電磁石のはたらき', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- E6 理科
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('R6RI012500', '104', 'E6', '15000', N'ものの燃え方', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R6RI022500', '104', 'E6', '15000', N'人の体のつくりと働き', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R6RI032500', '104', 'E6', '15000', N'水溶液の性質', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R6RI042500', '104', 'E6', '15000', N'てこのはたらき', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R6RI052500', '104', 'E6', '15000', N'月と太陽', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J1 理科
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('R7RI012500', '104', 'J1', '15000', N'身近な物理現象', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R7RI022500', '104', 'J1', '15000', N'身の回りの物質', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R7RI032500', '104', 'J1', '15000', N'植物の世界', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R7RI042500', '104', 'J1', '15000', N'大地の変化', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R7RI052500', '104', 'J1', '15000', N'光と音', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J2 理科
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('R8RI012500', '104', 'J2', '15000', N'電流とその利用', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R8RI022500', '104', 'J2', '15000', N'化学変化と原子・分子', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R8RI032500', '104', 'J2', '15000', N'動物の体のつくり', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R8RI042500', '104', 'J2', '15000', N'天気とその変化', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R8RI052500', '104', 'J2', '15000', N'化学変化と物質の質量', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');

-- J3 理科
INSERT INTO [$(DB_SCHEMA)].m_unit (unit_id, publish_company_code, grade_id, subject_code, unit_name, sort_no, registration_fiscal_year, valid_from, valid_to, unit_type, create_id, update_id) VALUES
('R9RI012500', '104', 'J3', '15000', N'運動とエネルギー', 1, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R9RI022500', '104', 'J3', '15000', N'化学変化とイオン', 2, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R9RI032500', '104', 'J3', '15000', N'生命の連続性', 3, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R9RI042500', '104', 'J3', '15000', N'地球と宇宙', 4, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system'),
('R9RI052500', '104', 'J3', '15000', N'自然と人間', 5, '2024', '2024-01-01', '2999-01-01', 1, 'system', 'system');


-- 領域マスタ (m_area) — 全教科対応 (TestPark参照)
INSERT INTO [$(DB_SCHEMA)].m_area (area_id, subject_code, area_name, registration_fiscal_year, valid_from, valid_to, create_id, update_id) VALUES
-- 国語 (11000): 5領域
('J101', '11000', N'話すこと・聞くこと', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
('J102', '11000', N'書くこと', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
('J103', '11000', N'読むこと', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
('J104', '11000', N'言葉の特徴や使い方', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
('J105', '11000', N'情報の扱い方', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
-- 算数 (12000): 5領域
('M101', '12000', N'数と計算', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
('M102', '12000', N'図形', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
('M103', '12000', N'測定', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
('M104', '12000', N'変化と関係', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
('M105', '12000', N'データの活用', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
-- 数学 (12001): 4領域
('A201', '12001', N'数と式', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
('A202', '12001', N'図形', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
('A203', '12001', N'関数', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
('A204', '12001', N'データの活用', '2024', '2023-12-01', '2999-03-31', 'system', 'system'),
-- 英語 (13000): 5領域
('E101', '13000', N'聞くこと', '2024', '2024-01-01', '2999-03-31', 'system', 'system'),
('E102', '13000', N'読むこと', '2024', '2024-01-01', '2999-03-31', 'system', 'system'),
('E103', '13000', N'話すこと[やり取り]', '2024', '2024-01-01', '2999-03-31', 'system', 'system'),
('E104', '13000', N'話すこと[発表]', '2024', '2024-01-01', '2999-03-31', 'system', 'system'),
('E105', '13000', N'書くこと', '2024', '2024-01-01', '2999-03-31', 'system', 'system'),
-- 社会 (14000): 3領域
('S101', '14000', N'地理的分野', '2024', '2024-01-01', '2999-03-31', 'system', 'system'),
('S102', '14000', N'歴史的分野', '2024', '2024-01-01', '2999-03-31', 'system', 'system'),
('S103', '14000', N'公民的分野', '2024', '2024-01-01', '2999-03-31', 'system', 'system'),
-- 理科 (15000): 4領域 (TestPark参照: 物質エネルギー/生命地球)
('R101', '15000', N'物質・エネルギー', '2024', '2024-01-01', '2999-03-31', 'system', 'system'),
('R102', '15000', N'生命・地球', '2024', '2024-01-01', '2999-03-31', 'system', 'system'),
('R103', '15000', N'粒子', '2024', '2024-01-01', '2999-03-31', 'system', 'system'),
('R104', '15000', N'エネルギー', '2024', '2024-01-01', '2999-03-31', 'system', 'system');

-- 解答類型マスタ (m_answer_type)
INSERT INTO [$(DB_SCHEMA)].m_answer_type (answer_type_code, is_correct, description) VALUES
(1, 1, N'完全正答（模範解答と一致）'),
(2, 1, N'ほぼ正しい（軽微な表記違い）'),
(3, 0, N'一部正しいが要素不足'),
(4, 0, N'考え方は合っているが結論が誤り'),
(5, 0, N'誤答だが関連知識の記載あり'),
(6, 0, N'誤答（全く異なる答え）'),
(7, 0, N'無解答（空欄）'),
(8, 0, N'無意味な記述（落書きなど）'),
(9, 0, N'複数解答（正誤混在）'),
(10, 0, N'採点不能（判別不能）');

-- カテゴリマスタ (m_category)
INSERT INTO [$(DB_SCHEMA)].m_category (category_id, category_name, create_id, update_id) VALUES
(1, N'生活・学習状況', 'system', 'system'),
(2, N'非認知能力', 'system', 'system'),
(9, N'自治体オリジナル設問', 'system', 'system');

-- サブカテゴリマスタ (m_sub_category)
INSERT INTO [$(DB_SCHEMA)].m_sub_category (sub_category_id, category_id, sub_category_name, description_text, display_order, create_id, update_id) VALUES
('11', 1, N'生活習慣', NULL, 1, 'system', 'system'),
('12', 1, N'主体的に学ぶ力', NULL, 2, 'system', 'system'),
('13', 1, N'学習におけるICT活用力', NULL, 3, 'system', 'system'),
('14', 1, N'家庭学習力', NULL, 4, 'system', 'system'),
('15', 1, N'リスク管理', NULL, 5, 'system', 'system'),
('21', 2, N'好奇心', NULL, 1, 'system', 'system'),
('22', 2, N'創造性', NULL, 2, 'system', 'system'),
('23', 2, N'メタ認知', NULL, 3, 'system', 'system'),
('24', 2, N'自制心', NULL, 4, 'system', 'system'),
('25', 2, N'自己効力感', NULL, 5, 'system', 'system'),
('26', 2, N'協調力', NULL, 6, 'system', 'system'),
('27', 2, N'楽観性・希望', NULL, 7, 'system', 'system'),
('28', 2, N'尊重・貢献', NULL, 8, 'system', 'system'),
('29', 2, N'コミュニケーション・他者信頼', NULL, 9, 'system', 'system'),
('30', 2, N'共感力', NULL, 10, 'system', 'system');

-- ドリパレベルマスタ (m_drillpark_level)
INSERT INTO [$(DB_SCHEMA)].m_drillpark_level (level_id, level_name, description) VALUES
(1, N'応用', NULL),
(2, N'標準', NULL),
(3, N'さかのぼり', NULL);

-- 意識レベルマスタ (m_awareness_level)
INSERT INTO [$(DB_SCHEMA)].m_awareness_level (awareness_level, awareness_level_name, from_score, to_score, deleted_flag, create_id, update_id) VALUES
('1', N'高い', 85, 100, 0, 'system', 'system'),
('2', N'普通', 65, 84, 0, 'system', 'system'),
('3', N'やや弱い', 45, 64, 0, 'system', 'system'),
('4', N'弱い', 0, 44, 0, 'system', 'system');

-- ドリパコードマスタ (m_drillpark_code)
INSERT INTO [$(DB_SCHEMA)].m_drillpark_code (drillpark_code, grade_id, subject_code, unit_id, area_id, level_id, create_id, update_id) VALUES
('E1-A201-1', 'E1', '12001', NULL, 'A201', 1, 'system', 'system'),
('E1-A201-2', 'E1', '12001', NULL, 'A201', 2, 'system', 'system');
