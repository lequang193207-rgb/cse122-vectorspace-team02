(function () {
  'use strict';
  window.DSTT_LECTURE_EXERCISES = {
    'bai-01': [
      { q: 'Cho A = [[1, 2], [3, 4]], B = [[2, 0], [1, 1]]. Tính phần tử hàng 1, cột 2 của AB.', accept: ['2'], hint: 'AB[1,2] = 1·0 + 2·1 = 2.' },
      { q: 'A là ma trận cỡ 2×3, B là ma trận cỡ 3×4. Ma trận AB có tất cả bao nhiêu phần tử?', accept: ['8'], hint: 'AB có cỡ 2×4 nên có 2·4 = 8 phần tử.' },
      { q: 'Cho A = [[2, −1], [0, 3]]. Tính tổng các phần tử trên đường chéo chính của A.', accept: ['5'], hint: 'Đường chéo chính gồm 2 và 3, tổng bằng 5.' },
      { q: 'Cho A = [[1, 2, 3], [4, 5, 6]]. Phần tử ở hàng 3, cột 2 của Aᵀ là bao nhiêu?', accept: ['6'], hint: '(Aᵀ)₃₂ = A₂₃ = 6.' },
      { q: 'Cho A = [[2, 1], [0, 3]], B = [[1, 0], [2, 1]]. Tính phần tử hàng 1, cột 1 của A + 2B.', accept: ['4'], hint: 'A + 2B = [[4, 1], [4, 5]] nên phần tử cần tìm là 4.' }
    ],
    'bai-02': [
      { q: 'Cho A = [[1, 2, 3], [0, 4, 5], [1, 0, 6]]. Khai triển theo hàng 1 để tính det(A).', accept: ['22'], hint: 'det(A) = 1·(4·6 − 5·0) − 2·(0·6 − 5·1) + 3·(0·0 − 4·1) = 24 + 10 − 12 = 22.' },
      { q: 'Cho A = [[2, 1], [5, 3]]. Tính det(A).', accept: ['1'], hint: 'det(A) = 2·3 − 1·5 = 1.' },
      { q: 'Cho A là ma trận 3×3 có det(A) = 4. Tính det(2A).', accept: ['32'], hint: 'det(2A) = 2³·det(A) = 8·4 = 32.' },
      { q: 'Cho A = [[1, 2], [3, 4]]. Tính det(A⁻¹).', accept: ['-0.5', '-1/2'], hint: 'det(A) = 4 − 6 = −2 nên det(A⁻¹) = 1/det(A) = −1/2.' },
      { q: 'Cho A = [[3, 1], [2, 1]]. Đổi chỗ hai hàng của A thì định thức mới bằng bao nhiêu?', accept: ['-1'], hint: 'det(A) = 3 − 2 = 1; đổi chỗ hai hàng đổi dấu nên định thức mới bằng −1.' }
    ],
    'bai-03': [
      { q: 'Giải hệ phương trình x + y = 5 và 2x − y = 1. Tìm x.', accept: ['2'], hint: 'Cộng hai phương trình được 3x = 6 nên x = 2, y = 3.' },
      { q: 'Cho A = [[2, 1], [1, 1]]. Tìm phần tử hàng 1, cột 2 của A⁻¹.', accept: ['-1'], hint: 'det(A) = 1 nên A⁻¹ = [[1, −1], [−1, 2]]; phần tử cần tìm là −1.' },
      { q: 'Hệ 2x + y = 4 và x − y = −1. Dùng quy tắc Cramer, tính định thức D của ma trận hệ số.', accept: ['-3'], hint: 'D = 2·(−1) − 1·1 = −3.' },
      { q: 'Hệ 2x + y = 4 và x − y = −1 có nghiệm (x; y). Tính x + y.', accept: ['3'], hint: 'Cộng hai phương trình được 3x = 3 nên x = 1, y = 2; x + y = 3.' },
      { q: 'Hệ thuần nhất x + 2y = 0 và 3x + 6y = 0 có bao nhiêu ẩn tự do?', accept: ['1'], hint: 'Hai phương trình tỉ lệ nên hạng bằng 1; số ẩn tự do là 2 − 1 = 1.' }
    ],
    'bai-04': [
      { q: 'Hệ x + y + z = 6, y + z = 5, z = 2 có nghiệm (x, y, z). Tính x + y.', accept: ['4'], hint: 'z = 2 nên y = 3 và x = 1; x + y = 4.' },
      { q: 'Cho ma trận A = [[1, 2], [2, 4]]. Tìm hạng của A.', accept: ['1'], hint: 'Hàng 2 bằng 2 lần hàng 1 nên chỉ có một hàng chốt; rank(A) = 1.' },
      { q: 'Hệ Ax = b có A cỡ 3×3 với rank(A) = 2 và rank([A | b]) = 3. Hệ có nghiệm không? Nhập 0 nếu không, 1 nếu có.', accept: ['0'], hint: 'Theo Kronecker–Capelli, rank(A) ≠ rank([A | b]) nên hệ vô nghiệm.' },
      { q: 'Hệ 2x + y − z = 1 và x − y + z = 2. Tìm số ẩn tự do.', accept: ['1'], hint: 'Hai phương trình độc lập nên hạng bằng 2; số ẩn tự do là 3 − 2 = 1.' },
      { q: 'Hệ x + y = 3 và 2x + 2y = 6 có vô số nghiệm dạng (3 − t; t). Tính x khi y = 1.', accept: ['2'], hint: 'Thay t = y = 1 vào x = 3 − t được x = 2.' }
    ],
    'bai-05': [
      { q: 'Trong ℝ³, W = {(x, y, z) | x + y + z = 0}. Tìm số chiều của W.', accept: ['2'], hint: 'Một ràng buộc độc lập trên ba ẩn nên còn hai ẩn tự do; dim W = 2.' },
      { q: 'Cho A = [[1, 2], [2, 4]]. Tìm số chiều của không gian hạt nhân N(A).', accept: ['1'], hint: 'rank(A) = 1 nên nullity = 2 − 1 = 1.' },
      { q: 'Cho A = [[1, 2, 3], [0, 1, 1]]. Tìm số chiều của không gian cột C(A).', accept: ['2'], hint: 'Hai cột chốt nên rank(A) = 2; dim C(A) = 2.' },
      { q: 'Tập W = {(x, y) ∈ ℝ² | x + y = 1} có phải không gian con của ℝ² không? Nhập 0 nếu không, 1 nếu có.', accept: ['0'], hint: 'W không chứa vectơ 0 vì 0 + 0 ≠ 1 nên W không phải không gian con.' },
      { q: 'Cho A = [[2, 1], [4, 2]]. Tìm số chiều của không gian dòng R(A).', accept: ['1'], hint: 'Hai hàng tỉ lệ nên rank(A) = 1; dim R(A) = 1.' }
    ],
    'bai-06': [
      { q: 'Trong ℝ⁴, cho v₁ = (1, 0, 0, 0), v₂ = (0, 1, 0, 0), v₃ = (1, 1, 0, 0), v₄ = (0, 0, 1, 0). Tìm số chiều của span{v₁, v₂, v₃, v₄}.', accept: ['3'], hint: 'v₃ = v₁ + v₂ nên hệ phụ thuộc; ba vectơ v₁, v₂, v₄ độc lập nên số chiều là 3.' },
      { q: 'Cho v₁ = (1, 2), v₂ = (2, 4). Hệ {v₁, v₂} độc lập tuyến tính hay phụ thuộc tuyến tính? Nhập 1 nếu độc lập, 0 nếu phụ thuộc.', accept: ['0'], hint: 'v₂ = 2v₁ nên hệ phụ thuộc tuyến tính.' },
      { q: 'Tìm m để hệ {(1, 2), (m, 4)} phụ thuộc tuyến tính.', accept: ['2'], hint: 'Hệ phụ thuộc khi định thức 1·4 − 2·m = 0, suy ra m = 2.' },
      { q: 'Trong ℝ³, cho v₁ = (1, 0, 1), v₂ = (0, 1, 1). Tìm số chiều của span{v₁, v₂}.', accept: ['2'], hint: 'Hai vectơ không tỉ lệ nên độc lập tuyến tính; số chiều là 2.' },
      { q: 'Cơ sở B = {b₁ = (1, 1), b₂ = (1, 0)} của ℝ². Tọa độ của v = (3, 1) theo cơ sở B là (c₁, c₂). Tính c₁.', accept: ['1'], hint: 'c₁b₁ + c₂b₂ = (c₁ + c₂, c₁) = (3, 1) nên c₁ = 1, c₂ = 2.' }
    ],
    'bai-07': [
      { q: 'Cho u = (1, 2) và v = (2, a). Tìm a để u vuông góc với v.', accept: ['-1'], hint: 'u·v = 1·2 + 2·a = 0 nên a = −1.' },
      { q: 'Cho u = (1, 2, 2). Tính độ dài ‖u‖.', accept: ['3'], hint: '‖u‖ = √(1² + 2² + 2²) = √9 = 3.' },
      { q: 'Cho u = (1, 1, 1) và v = (1, 0, 1). Tính tích vô hướng u·v.', accept: ['2'], hint: 'u·v = 1·1 + 1·0 + 1·1 = 2.' },
      { q: 'Cho W = span{(1, 0, 0), (0, 1, 0)} trong ℝ³. Tìm số chiều của phần bù trực giao W⊥.', accept: ['1'], hint: 'W⊥ = span{(0, 0, 1)} nên dim W⊥ = 3 − 2 = 1.' },
      { q: 'Trực giao hóa Gram–Schmidt: u₁ = (1, 1), u₂ = (1, 0), v₁ = u₁, v₂ = u₂ − (u₂·v₁ / v₁·v₁)v₁. Tính hệ số (u₂·v₁)/(v₁·v₁).', accept: ['0.5', '1/2'], hint: 'u₂·v₁ = 1 và v₁·v₁ = 2 nên hệ số bằng 1/2.' }
    ],
    'bai-08': [
      { q: 'Chiếu vuông góc b = (3, 4) lên trục Ox (span{(1, 0)}). Tìm hoành độ của hình chiếu.', accept: ['3'], hint: 'Hình chiếu của b lên Ox là (3, 0) nên hoành độ bằng 3.' },
      { q: 'Cho a = (2, 1) và b = (3, 4). Tính tích vô hướng a·b.', accept: ['10'], hint: 'a·b = 2·3 + 1·4 = 10.' },
      { q: 'Cho a = (1, 2), b = (3, 0). Hệ số hình chiếu c = (b·a)/(a·a). Tính c.', accept: ['0.6', '3/5'], hint: 'b·a = 3, a·a = 5 nên c = 3/5 = 0,6.' },
      { q: 'Ma trận chiếu vuông góc lên đường thẳng span{(1, 0)} trong ℝ² có dạng [[1, 0], [0, k]]. Tìm k.', accept: ['0'], hint: 'Phép chiếu lên trục Ox giữ nguyên tọa độ thứ nhất và đặt tọa độ thứ hai bằng 0, nên k = 0.' },
      { q: 'Bình phương tối thiểu cho đường thẳng y = ax + b đi qua hai điểm (0; 1) và (1; 3). Tìm a.', accept: ['2'], hint: 'Thay hai điểm: b = 1 và a + b = 3, suy ra a = 2, b = 1.' }
    ],
    'bai-09': [
      { q: 'Trong ℝ², cơ sở B = {b₁ = (1, 1), b₂ = (1, 0)}. Tọa độ của v = (3, 1) trong cơ sở B là (c₁, c₂). Tính c₁ + c₂.', accept: ['3'], hint: 'c₁b₁ + c₂b₂ = (c₁ + c₂, c₁) = (3, 1) nên c₁ = 1, c₂ = 2; tổng bằng 3.' },
      { q: 'Ma trận chuyển từ cơ sở B = {b₁ = (1, 1), b₂ = (1, 0)} sang cơ sở chính tắc có các cột là b₁, b₂. Tính phần tử hàng 1, cột 1 của ma trận đó.', accept: ['1'], hint: 'Ma trận P = [[1, 1], [1, 0]] nên phần tử hàng 1, cột 1 bằng 1.' },
      { q: 'Cho P = [[1, 1], [1, 0]] là ma trận chuyển cơ sở. Nếu [v]_B = (2; 1) thì v = P[v]_B. Tìm tọa độ thứ nhất của v.', accept: ['3'], hint: 'v = 2·(1, 1) + 1·(1, 0) = (3, 2) nên tọa độ thứ nhất bằng 3.' },
      { q: 'Cho P = [[1, 1], [1, 0]]. Tính det(P).', accept: ['-1'], hint: 'det(P) = 1·0 − 1·1 = −1.' },
      { q: 'Cho P = [[2, 0], [0, 1]] là ma trận chuyển cơ sở. Tìm phần tử hàng 1, cột 1 của P⁻¹.', accept: ['0.5', '1/2'], hint: 'P⁻¹ = [[1/2, 0], [0, 1]] nên phần tử cần tìm bằng 1/2.' }
    ],
    'bai-10': [
      { q: 'Cho ánh xạ tuyến tính T(x, y) = (2x + y, x − y). Tính T(1, 2) theo dạng (a; b).', accept: ['4;-1', '4,-1'], hint: 'T(1, 2) = (2·1 + 2, 1 − 2) = (4, −1).' },
      { q: 'Cho T(x, y, z) = (x + y, y − z). Tìm phần tử hàng 2, cột 3 của ma trận chính tắc của T.', accept: ['-1'], hint: 'Ma trận chính tắc là [[1, 1, 0], [0, 1, −1]] nên phần tử hàng 2, cột 3 bằng −1.' },
      { q: 'Cho T: ℝ³ → ℝ², T(x, y, z) = (x + y, y − z). Tìm số chiều của hạt nhân Ker T.', accept: ['1'], hint: 'rank(T) = 2 nên dim Ker T = 3 − 2 = 1.' },
      { q: 'Cho T: ℝ² → ℝ³, T(x, y) = (x, y, 0). Tìm số chiều của ảnh Im T.', accept: ['2'], hint: 'T(e₁) = (1, 0, 0), T(e₂) = (0, 1, 0) độc lập nên dim Im T = 2.' },
      { q: 'Cho T(x, y) = (x + y, x − y). Tính T(3, 1) theo dạng (a; b).', accept: ['4;2', '4,2'], hint: 'T(3, 1) = (3 + 1, 3 − 1) = (4, 2).' }
    ],
    'bai-11': [
      { q: 'Cho ma trận A = [[2, 1], [1, 2]]. Tìm giá trị riêng lớn hơn của A.', accept: ['3'], hint: 'det(A − λI) = (2 − λ)² − 1 = 0 nên λ = 1 hoặc λ = 3.' },
      { q: 'Cho A = [[3, 0], [0, 5]]. Tìm giá trị riêng nhỏ hơn của A.', accept: ['3'], hint: 'Ma trận chéo nên trị riêng là các phần tử chéo 3 và 5.' },
      { q: 'Cho A = [[2, 1], [0, 2]]. Tìm giá trị riêng của A.', accept: ['2'], hint: 'Ma trận tam giác nên trị riêng là các phần tử trên đường chéo: λ = 2 (bội 2).' },
      { q: 'Với A = [[2, 1], [1, 2]], vectơ riêng ứng với λ = 3 có dạng (t; t). Chọn t = 1, tính tổng các tọa độ của vectơ riêng.', accept: ['2'], hint: '(A − 3I)v = 0 cho −x + y = 0 nên v = (1, 1); tổng tọa độ bằng 2.' },
      { q: 'Cho A = PDP⁻¹ với D = [[2, 0], [0, 3]]. Tính giá trị riêng lớn nhất của A².', accept: ['9'], hint: 'A² = PD²P⁻¹ với D² = [[4, 0], [0, 9]], nên trị riêng lớn nhất là 9.' }
    ],
    'bai-12': [
      { q: 'Cho ma trận A = [[4, 1], [1, k]]. Tìm số nguyên k nhỏ nhất để A xác định dương.', accept: ['1'], hint: 'Cần 4 > 0 và det(A) = 4k − 1 > 0, tức k > 1/4; số nguyên nhỏ nhất là k = 1.' },
      { q: 'Cho A = [[2, 1], [1, 2]]. Tính tích hai giá trị riêng của A.', accept: ['3'], hint: 'Tích các giá trị riêng bằng det(A) = 2·2 − 1·1 = 3.' },
      { q: 'Cho A = [[1, 2], [0, 3]]. Tính vết (trace) của A.', accept: ['4'], hint: 'Vết bằng tổng các phần tử trên đường chéo chính: 1 + 3 = 4.' },
      { q: 'Ma trận A = [[1, 2], [2, 1]] có giá trị riêng 3 và −1. A có xác định dương không? Nhập 1 nếu có, 0 nếu không.', accept: ['0'], hint: 'A có trị riêng âm (−1) nên không xác định dương.' },
      { q: 'Cho A = [[5, 2], [2, 2]]. Tính det(A).', accept: ['6'], hint: 'det(A) = 5·2 − 2·2 = 6 > 0; kết hợp 5 > 0 nên A xác định dương.' }
    ],
    'bai-13': [
      { q: 'Cho A = [[3, 0], [0, 4]]. Tìm giá trị kỳ dị lớn nhất σ₁ của A.', accept: ['4'], hint: 'Các giá trị kỳ dị là 3 và 4 nên σ₁ = 4.' },
      { q: 'Cho A = [[3, 0], [0, 4]]. Tìm giá trị kỳ dị nhỏ nhất σ₂ của A.', accept: ['3'], hint: 'AᵀA = [[9, 0], [0, 16]] có trị riêng 9, 16 nên σ₂ = √9 = 3.' },
      { q: 'Cho A = [[2, 0], [0, 0]]. Tìm giá trị kỳ dị lớn nhất của A.', accept: ['2'], hint: 'AᵀA = [[4, 0], [0, 0]] có trị riêng lớn nhất 4 nên σ₁ = √4 = 2.' },
      { q: 'Cho A = [[2, 0], [0, 0]]. Tìm hạng của A (số giá trị kỳ dị dương).', accept: ['1'], hint: 'A chỉ có một giá trị kỳ dị dương là 2 nên rank(A) = 1.' },
      { q: 'Cho A = [[2, 0], [0, 4]]. Ma trận giả nghịch đảo A⁺ = [[a, 0], [0, b]]. Tìm a.', accept: ['0.5', '1/2'], hint: 'Với ma trận chéo, A⁺ có các phần tử chéo 1/2 và 1/4, nên a = 1/2.' }
    ]
  };
})();
