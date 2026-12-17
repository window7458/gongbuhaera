import Foundation
import FirebaseDatabase

// ⚠️ GoogleService-Info.plist가 Realtime Database 생성 "이전"에 다운받은 파일이면
// DATABASE_URL 값이 없어서 Database.database()가 크래시 날 수 있습니다.
// 그래서 URL을 코드에 직접 명시합니다. Firebase 콘솔 > Realtime Database 상단에 있는
// 주소가 바뀌면 (리전 옮기는 등) 이 값도 같이 바꿔주세요.
let rtdbURL = "https://gongbuhaera-13977-default-rtdb.firebaseio.com"

func rtdbRoot() -> DatabaseReference {
    Database.database(url: rtdbURL).reference()
}

// MARK: - Codable <-> Dictionary 변환 (RTDB는 Firestore처럼 자동 Codable 지원이 없어서 직접 변환)
extension Encodable {
    func asRTDBDictionary() throws -> [String: Any] {
        let data = try JSONEncoder().encode(self)
        guard let dict = try JSONSerialization.jsonObject(with: data) as? [String: Any] else {
            throw NSError(domain: "RTDBEncoding", code: -1, userInfo: [NSLocalizedDescriptionKey: "딕셔너리 변환 실패"])
        }
        return dict
    }
}

extension Decodable {
    static func fromRTDBDictionary(_ dict: [String: Any]) throws -> Self {
        let data = try JSONSerialization.data(withJSONObject: dict)
        return try JSONDecoder().decode(Self.self, from: data)
    }
}

// MARK: - DatabaseReference async/await 래퍼
extension DatabaseReference {
    func getValueAsync() async throws -> DataSnapshot {
        try await withCheckedThrowingContinuation { continuation in
            self.observeSingleEvent(of: .value, with: { snapshot in
                continuation.resume(returning: snapshot)
            }) { error in
                continuation.resume(throwing: error)
            }
        }
    }

    func setValueAsync(_ value: Any?) async throws {
        try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, Error>) in
            self.setValue(value) { error, _ in
                if let error {
                    continuation.resume(throwing: error)
                } else {
                    continuation.resume(returning: ())
                }
            }
        }
    }

    func updateChildValuesAsync(_ values: [AnyHashable: Any]) async throws {
        try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, Error>) in
            self.updateChildValues(values) { error, _ in
                if let error {
                    continuation.resume(throwing: error)
                } else {
                    continuation.resume(returning: ())
                }
            }
        }
    }

    func removeValueAsync() async throws {
        try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, Error>) in
            self.removeValue { error, _ in
                if let error {
                    continuation.resume(throwing: error)
                } else {
                    continuation.resume(returning: ())
                }
            }
        }
    }
}
